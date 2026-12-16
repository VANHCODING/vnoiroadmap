// Share one download for the lesson reader and the Python step player.
const files = Object.create(null)
let request
let library

export function loadLibrary() {
  if (!request) {
    request = fetch('./lessons.json')
      .then((r) => {
        if (!r.ok) throw Error('Missing lessons.json')
        return r.json()
      })
      .then((data) => {
        if (!data?.['01-01']?.program || !data?.['26-05']?.recording)
          throw Error('Invalid lessons.json')
        for (const [id, entry] of Object.entries(data))
          files['../examples/' + id + '.py'] = entry.program
        library = data
      })
      .catch((error) => {
        request = null
        throw error
      })
  }
  return request
}
export const recordingFor = (id) => JSON.parse(library[id].recording)
export default files
