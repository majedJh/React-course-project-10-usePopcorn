# UsePopcorn App

A project I did while following the tutorial of [Jonas Schmedtmann](https://www.udemy.com/user/jonasschmedtmann/)

## App functionality

This apps allows the user to search for a movie by it's name,select it to see detailed information of this film (the page title on the browser changes to the title of the selected film), rate it, and add it to the watched movies list. This list is saved to the local storage so it can be saved if the user leaves the website. Also the user is able to control the inputs using the keyboard; focusing the inputs by pressing the enter key and going back by pressing the escape key. Also the app provides the user with an error message for any type of error (no internet connection, movie not found, etc..) and with a loading message while the movies are being fetched.

## How it is done

I used [OMDB Movie API](https://www.omdbapi.com/) to fetch the movies, by both the name (input from the user) and the IMDB ID (input from the app).

## What I learned

First of all I almost mastered the useState hook by using it +10 times in the project. I also learned the useEffect hook, when and how to use it, the dependency array and all the other functionallity of it. Furthermore I learned the useRef hook, how to use it, how it is a halfway point between useEffect and useState hooks and how to perfectly link it with some DOM element. I practiced more function-based components, managing their states and props and conditional rendering for a lot of components. I handled all multi-level prop drilling. One the best things I Learned is custom hooks, making the whole program more organized, effecient and reusable. Finally I used two fetching functionallities, one for the movies list overview (name and poster), and the other for a more detailed view when the user selects a film. I handled the errors and the loading phases using states and try-catch-finally fetches, preventing unwanted repetitive fetch requests by using an abort controller with the fetches as a cleanup function after the useEffect.

## Screenshots

![](./screenshots/Screenshot%202025-09-04%20173034.png)

![](./screenshots/Screenshot%202025-09-04%20173000.png)

![](./screenshots/Screenshot%202025-09-04%20173117.png)
