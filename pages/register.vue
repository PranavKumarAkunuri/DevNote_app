<template>
    <div class="flex bg-black h-screen">
        <div class="bg-zinc-900 w-[516px] p-12 flex flex-col justify-center">
            <logo />
            <h1 class="text-white font-bold text-lg mt-8">Sign up for a free account</h1>
            <p class="text-zinc-300 text-sm">Already registered? <nuxt-link to="/login" class="font-bold text-[#D84C4C] underline mt-0.5">Log in</nuxt-link> to your account</p>
            <form @submit.prevent="submit">
                <div class="mt-8">
                    <label for="" class="text-white text-sm block mb-0.5">Email Address</label>
                    <input v-model="email" placeholder="you@example.com" type="email" class="block w-full px-4 py-2 bg-zinc-800 border border-zinc-500 rounded text-white text-sm"/>
                </div>
                <div class="mt-6">
                    <label for="" class="text-white text-sm block mb-0.5">Password</label>
                    <input v-model="password" placeholder="Enter your password" type="password" class="block w-full px-4 py-2 bg-zinc-800 border border-zinc-500 rounded text-white text-sm"/>
                </div>
                <div>
                    <button class="w-full mt-4 bg-[#D84C4C] rounded-full px-4 py-2 text-sm font-bold"><span>Sign Up</span></button>
                </div>
            </form>
        </div>
        <div>

        </div>
    </div>
</template>

<script setup>
    import Swal from 'sweetalert2'

    const email = ref('')
    const password = ref('')

    async function submit() {
        console.log(email.value)
        console.log(password.value)
        try{
            const response = await $fetch('/api/user', {
                method: 'POST',
                body: {
                    email: email.value,
                    password: password.value,
                },
            })
            const { isConfirmed } = await Swal.fire({
              title: 'Success!',
              text: 'Account Created Successfully.',
              icon: 'success',
              confirmButtonText: 'Close'
            })

            if ( isConfirmed ){
                navigateTo('/')
            }
        } catch(error) {
            console.log('ERROR:')
            console.log(error.response?._data?.message)
            Swal.fire({
              title: 'Error!',
              text: error.response?._data?.message,
              icon: 'error',
              confirmButtonText: 'Close'
            })
        }
    }
</script>