import { useState } from "react"
import { useQuery } from "@apollo/client/react"
import { BOOKS_WITH_GENRE_FILTER } from "../queries"

const Books = ({ show }) => {
  const [selectedGenre, setSelectedGenre] = useState(null)
  const result = useQuery(BOOKS_WITH_GENRE_FILTER, {
    skip: !show,
  })

  if (!show) {
    return null
  }

  if (result.loading) {
    return <p>Loading books...</p>
  }

  if (result.error) {
    return <p>Could not load books: {result.error.message}</p>
  }

  if (!result.data) {
    return <p>No book data available.</p>
  }

  const genres = [...new Set(result.data.allGenres.flatMap((book) => book.genres))]

  return (
    <div>
      <h2>books</h2>

      <p>in genre: {selectedGenre || "all genres"}</p>

      <table>
        <tbody>
          <tr>
            <th></th>
            <th>author</th>
            <th>published</th>
            <th>genres</th>
          </tr>
          {result.data.allBooks.map((book) => (
            <tr key={book.id}>
              <td>{book.title}</td>
              <td>{book.author.name}</td>
              <td>{book.published}</td>
              <td>{book.genres.join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <button onClick={() => {
          setSelectedGenre(null)
          result.refetch({ genre: null })
        }}>all genres</button>
        {genres.map((genre) => (
          <button key={genre} onClick={() => {
            setSelectedGenre(genre)
            result.refetch({ genre })
          }}>
            {genre}
          </button>
        ))}
      </div>
    </div>
  )
}

export default Books
