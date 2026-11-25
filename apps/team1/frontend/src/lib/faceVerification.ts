const API_KEY = process.env.LUXAND_TOKEN!
 
export async function checkFaceMatch(img1: File, img2: File) {
  const form = new FormData()
  form.append('face1', img1)
  form.append('face2', img2)
 
  const res = await fetch('https://api.luxand.cloud/photo/similarity', {
    method: 'POST',
    headers: { token: API_KEY },
    body: form
  })
 
  const data = await res.json()
  return data.similarity || 0
}
 
export async function checkLiveness(file: File) {
  const form = new FormData()
  form.append('photo', file)
 
  const res = await fetch('https://api.luxand.cloud/photo/liveness', {
    method: 'POST',
    headers: { token: API_KEY },
    body: form
  })
 
  const data = await res.json()
  return data.score || 0
}