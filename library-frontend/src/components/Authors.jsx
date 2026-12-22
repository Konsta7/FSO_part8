import { useQuery , useMutation} from "@apollo/client/react"
import { ALL_AUTHORS, EDIT_AUTHOR } from "../queries"
import { useState } from "react"

const Authors = ({ show, token}) => {
  const [name, setName] = useState('')
  const [born, setBorn] = useState('')
  const result = useQuery(ALL_AUTHORS, {
    skip: !show,
  })

  const [editAuthor] = useMutation(EDIT_AUTHOR, {
    refetchQueries: [{ query: ALL_AUTHORS }],
    onCompleted: (data) => {
      if (!data.editAuthor) {
        console.log('Author not found')
      }
    }
  })

  if (!show) {
    return null
  }

  if (result.loading) {
    return <p>Loading authors...</p>
  }

  if (result.error) {
    return <p>Could not load authors: {result.error.message}</p>
  }

  if (!result.data) {
    return <p>No author data available.</p>
  }

  const submit = async (event) => {
    event.preventDefault()

    await editAuthor({ variables: {name, setBornTo: Number(born)} } )

    setName('')
    setBorn('')
  }

  return (
    <div>
      <h2>authors</h2>
      <table>
        <tbody>
          <tr>
            <th></th>
            <th>born</th>
            <th>books</th>
          </tr>
          {result.data.allAuthors.map((a) => (
            <tr key={a.id}>
              <td>{a.name}</td>
              <td>{a.born}</td>
              <td>{a.bookCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {token ?(
        <>
          <h2>set birthyear</h2>
          <form onSubmit={submit}>
            <label>
              name
              <select name="name" value={name} onChange={({ target }) => setName(target.value)} required>
                <option value="" disabled>Select author</option>
                {result.data.allAuthors.map((a) => (
                  <option key={a.id} value={a.name}>{a.name}</option>
                ))}
              </select>
            </label>
            <label>
              born
              <input value={born} onChange={({ target }) => setBorn(target.value)}/>
            </label>
            <button type="submit">update author</button>
          </form>
        </>
        ) : null
      }
    </div>
  )
}

export default Authors
