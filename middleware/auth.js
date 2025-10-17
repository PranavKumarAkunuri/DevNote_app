export default defineNuxtRouteMiddleware(async (event) => {
    if(process.client) return

    const { $verifyJwtToken } = useNuxtApp()

    console.log('middleware fired.')
    const jwt = useCookie('DevNoteJWT')
    if (!jwt.value) {
        return navigateTo('/register')
    }
    try {
        await $verifyJwtToken(jwt.value, process.env.JWT_SECRET)
    } catch (error) {
        return navigateTo('/register')
    }
})
