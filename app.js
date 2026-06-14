import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

const supabaseUrl = 'https://zwrwyfmkfxnqdcgklrrs.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp3cnd5Zm1rZnhucWRjZ2tscnJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwMDEyNzAsImV4cCI6MjA5NDU3NzI3MH0.JK5URjx8gfrXUGegwDNzePThYtnzjAVkXL65UiLUf8A'

const supabase = createClient(supabaseUrl, supabaseKey)

const registerBtn = document.getElementById('registerBtn')
const statusText = document.getElementById('status')

registerBtn.addEventListener('click', async () => {

  const name = document.getElementById('name').value
  const brand = document.getElementById('brand').value
  const photoFile = document.getElementById('photo').files[0]

  console.log('Nama:', name)
console.log('Brand:', brand)
console.log('Photo:', photoFile)

if (name === '' || brand === '' || !photoFile) {
  statusText.innerText = 'Semua data wajib diisi'
  return
}

  statusText.innerText = 'Uploading foto...'

  // nama file unik
  const fileName = Date.now() + '-' + photoFile.name

  // upload foto ke storage
  const { error: uploadError } = await supabase.storage
    .from('players')
    .upload(fileName, photoFile)

  if (uploadError) {
    console.log(uploadError)
    statusText.innerText = 'Upload foto gagal'
    return
  }

  // ambil public url
  const { data: publicUrlData } = supabase.storage
    .from('players')
    .getPublicUrl(fileName)

  const photoUrl = publicUrlData.publicUrl

  statusText.innerText = 'Menyimpan peserta...'

  // simpan ke database
  const { data, error: insertError } = await supabase
    .from('players')
    .insert([
      {
        name: name,
        brand: brand,
        photo_url: photoUrl
      }
    ])
    .select()

  if (insertError) {
    console.log(insertError)
    statusText.innerText = 'Gagal menyimpan peserta'
  } else {
    const player = data[0]

    // simpan data pemain ke browser
    localStorage.setItem('playerId', player.id)

    statusText.innerText = 'Pendaftaran berhasil!'

    // pindah ke waiting room
    window.location.href = 'waiting.html'
  }

})

const photoInput = document.getElementById('photo')
const fileNameText = document.getElementById('fileName')
const previewImage = document.getElementById('previewImage')

photoInput.addEventListener('change', () => {

  const file = photoInput.files[0]

  if (file) {

    fileNameText.innerText = file.name

    previewImage.src = URL.createObjectURL(file)

    previewImage.style.display = 'block'

  }

})