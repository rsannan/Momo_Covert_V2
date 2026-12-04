export function useProfileSheet() {
  const open = useState('profile-sheet-open', () => false)

  function openProfile() {
    open.value = true
  }

  function closeProfile() {
    open.value = false
  }

  return { open, openProfile, closeProfile }
}
