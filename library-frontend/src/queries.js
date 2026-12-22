import { gql } from "@apollo/client"

export const ALL_AUTHORS = gql `
  query {
    allAuthors {
      id
      name
      born
      bookCount
    }
  }
`

export const ALL_BOOKS = gql `
  query {
    allBooks {
      id
      title
      published
      author {
        id
        name
        born
        bookCount
      }
      genres
    }
  }
`

export const BOOKS_WITH_GENRE_FILTER = gql `
  query BooksWithGenreFilter($genre: String) {
    allGenres: allBooks {
      genres
    }
    allBooks(genre: $genre) {
      id
      title
      published
      author {
        id
        name
        born
        bookCount
      }
      genres
    }
  }
`

export const FILTERED_BOOKS = gql `
  query {
    me {
      favoriteGenre
    }
    filteredBooks {
      id
      title
      published
      author {
        id
        name
        born
        bookCount
      }
      genres
    }
  }
`

export const ADD_BOOK = gql `
  mutation (
    $title: String!
    $published: Int!
    $author: String!
    $genres: [String!]!
  ) {
    addBook(title: $title, published: $published, author: $author, genres: $genres) {
      id
      title
      published
      author {
        id
        name
        born
        bookCount
      }
      genres
    }
  }
`

export const EDIT_AUTHOR = gql `
  mutation (
    $name: String!
    $setBornTo: Int!
  ) {
    editAuthor(name: $name, setBornTo: $setBornTo) {
      name
      born
    }
  }
`

export const LOGIN = gql`
  mutation login($username: String!, $password: String!) {
    login(username: $username, password: $password)  {
      value
    }
  }
`