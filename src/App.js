import { useEffect, useRef, useState } from "react";
import StarRating from "./StartRating.js"
import { useMovies } from "./useMovies.js";
import { useLocalStorageState } from "./useLocalStorageState.js";
import { useKey } from "./useKey.js";

const average = (arr) =>
  arr.reduce((acc, cur, i, arr) => acc + cur / arr.length, 0);

const key = "5440e219";

export default function App() {

  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const { movies, isLoading, error } = useMovies(query, handleCloseMovie);

  const [watched, setWatched] = useLocalStorageState([], "watched");

  function handleSelectMovie(id) {
    setSelectedId(selectedId => id === selectedId ? null : id);
  }

  function handleCloseMovie() {
    setSelectedId(null);
  }

  function handleAddWatched(movie) {
    setWatched(watched => [...watched, movie]);
  }

  function handleDeleteWatched(id) {
    setWatched(watched => watched.filter(movie => movie.imdbID !== id));
  }

  return (
    <>
      <NavBar>
        <Search query={query} setQuery={setQuery}></Search>
        <NumResults movies={movies}></NumResults>
      </NavBar>
      <Main>
        <Box>
          {!isLoading && !error && <MoviesList movies={movies} onSelectMovie={handleSelectMovie}></MoviesList>}
          {isLoading && <Loader></Loader>}
          {error && <ErrorMessage message={error}></ErrorMessage>}
        </Box>
        <Box>
          {selectedId ? <MovieDetails selectedId={selectedId}
            onCloseMovie={handleCloseMovie}
            onAddWatched={handleAddWatched}
            watched={watched}
          >
          </MovieDetails> :
            <>
              <WatchedSummary watched={watched}></WatchedSummary>
              <WatchedMoviesList
                watched={watched}
                onDeleteWatched={handleDeleteWatched}
              ></WatchedMoviesList>
            </>}
        </Box>
      </Main>
    </>
  );
}

function Loader() {
  return <p className="loader">Loading...</p>
}

function ErrorMessage({ message }) {
  return <p className="error">
    <span>⛔</span>
    {message}
  </p>
}

function NavBar({ children }) {
  return <nav className="nav-bar">
    <Logo></Logo>
    {children}
  </nav>
}

function Logo() {
  return <div className="logo">
    <span role="img">🍿</span>
    <h1>usePopcorn</h1>
  </div>
}

function Search({ query, setQuery }) {

  const inputEle = useRef(null);

  useKey(() => {
    if (document.activeElement === inputEle.current) return;
    inputEle.current.focus();
    setQuery("");
  }, "Enter")

  return <input
    className="search"
    type="text"
    placeholder="Search movies..."
    value={query}
    onChange={e => setQuery(e.target.value)}
    ref={inputEle}
  />
}


function NumResults({ movies }) {
  return <p className="num-results">
    Found <strong>{movies?.length ?? 0}</strong> results
  </p>
}

function Main({ children }) {
  return <main className="main">
    {children}
  </main>
}

function Box({ children }) {
  const [isOpen, setIsOpen] = useState(true);

  return <div className="box">
    <button
      className="btn-toggle"
      onClick={() => setIsOpen((open) => !open)}
    >
      {isOpen ? "–" : "+"}
    </button>
    {isOpen && children}
  </div>
}

function MoviesList({ movies, onSelectMovie }) {
  return <ul className="list list-movies">
    {movies?.map((movie) => (
      <Movie movie={movie} onSelectMovie={onSelectMovie} key={movie.imdbID}></Movie>
    ))}
  </ul>
}

function Movie({ movie, onSelectMovie }) {
  return <li onClick={() => onSelectMovie(movie.imdbID)}>
    <img src={movie.Poster} alt={`${movie.Title} poster`} />
    <h3>{movie.Title}</h3>
    <div>
      <p>
        <span>🗓</span>
        <span>{movie.Year}</span>
      </p>
    </div>
  </li>
}

function MovieDetails({ selectedId, onCloseMovie, onAddWatched, watched }) {

  const [movie, setMovie] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [userRating, setUserRating] = useState("");

  const countRef = useRef(0);

  useEffect(() => {
    if (userRating) countRef.current++;
  }, [userRating]);

  let watchedMovie;
  const isWatched = watched.some(watchedMovie => watchedMovie.imdbID === selectedId);
  if (isWatched) {
    watchedMovie = watched.find(watchedMovie => watchedMovie.imdbID === selectedId);
  }

  const { Title: title, Year: year, Runtime: runtime,
    imdbRating, Plot: plot, Released: released,
    Actors: actors, Director: director,
    Poster: poster, Genre: genre } = movie;

  function handleAdd() {
    if (isWatched) return;
    const newWatchedMovie = {
      imdbID: selectedId,
      title, year, poster,
      imdbRating: Number(imdbRating),
      runtime: Number(runtime.split(" ").at(0)),
      userRating,
      countRatingDecisions: countRef.current
    }
    onAddWatched(newWatchedMovie);
    onCloseMovie();
  }

  useKey(onCloseMovie, "Escape");

  useEffect(() => {
    async function getMovieDetails() {
      setIsLoading(true);
      const res = await fetch(`http://www.omdbapi.com/?apikey=${key}&i=${selectedId}`);
      const data = await res.json();
      setMovie(data);
      setIsLoading(false);
    }
    getMovieDetails();
  }, [selectedId]);


  useEffect(function () {
    if (!title) return;
    document.title = `Movie | ${title}`

    return () => { document.title = "usePopcorn" }
  }, [title]);


  return <div className="details">
    {isLoading ? <Loader></Loader> :
      <>
        <header>
          <img src={poster} alt={`Poster of ${title}`}></img>
          <div className="details-overview">
            <h2>{title}</h2>
            <p>{released} &bull; {runtime}</p>
            <p>{genre}</p>
            <p><span>⭐</span>{imdbRating} IMDb rating</p>
          </div>
        </header>
        <button className="btn-back" onClick={onCloseMovie}>&#10229;</button>
        <section>
          <div className="rating">
            {isWatched ? <p>You rated this movie {watchedMovie.userRating} ⭐</p> :
              <>
                <StarRating maxRating={10} size={24} onSetRating={setUserRating}></StarRating>
                {userRating > 0 && <button className="btn-add" onClick={handleAdd}>Add to list</button>}
              </>}
          </div>
          <p><em>{plot}</em></p>
          <p>Staring {actors}</p>
          <p>Directed by {director}</p>
        </section>
      </>}
  </div>
}

function WatchedSummary({ watched }) {
  const avgImdbRating = average(watched.map((movie) => movie.imdbRating));
  const avgUserRating = average(watched.map((movie) => movie.userRating));
  const avgRuntime = average(watched.map((movie) => movie.runtime));

  return <div className="summary">
    <h2>Movies you watched</h2>
    <div>
      <p>
        <span>#️⃣</span>
        <span>{watched.length} movies</span>
      </p>
      <p>
        <span>⭐️</span>
        <span>{avgImdbRating.toFixed(2)}</span>
      </p>
      <p>
        <span>🌟</span>
        <span>{avgUserRating.toFixed(2)}</span>
      </p>
      <p>
        <span>⏳</span>
        <span>{avgRuntime} min</span>
      </p>
    </div>
  </div>;
}

function WatchedMoviesList({ watched, onDeleteWatched }) {
  return <ul className="list">
    {watched.map((movie) => (
      <WatchedMovie
        movie={movie}
        key={movie.imdbID}
        onDeleteWatched={onDeleteWatched}
      ></WatchedMovie>
    ))}
  </ul>
}

function WatchedMovie({ movie, onDeleteWatched }) {
  return <li>
    <img src={movie.poster} alt={`${movie.title} poster`} />
    <h3>{movie.title}</h3>
    <div>
      <p>
        <span>⭐️</span>
        <span>{movie.imdbRating}</span>
      </p>
      <p>
        <span>🌟</span>
        <span>{movie.userRating}</span>
      </p>
      <p>
        <span>⏳</span>
        <span>{movie.runtime} min</span>
      </p>
      <button className="btn-delete" onClick={() => onDeleteWatched(movie.imdbID)}>X</button>
    </div>
  </li>
}
