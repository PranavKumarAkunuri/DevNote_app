<template>
    <div class="flex bg-zinc-900 h-screen">
        <div class="bg-black w-[338px] p-8 flex flex-col overflow-scroll">
            <logo />
            <div>
                <p class="text-xs font-bold text-[#fff] mt-15 mb-6">Today</p>
                <div class="ml-4 space-y-4">
                    <div v-for="note in todaysNotes" class="p-2 rounded-lg cursor-pointer" :class="{'bg-[#D84C4C]': note.id === selectedNote.id, 'hover:bg-[#D84C4C]/40': note.id !== selectedNote.id}" @click="selectedNote = note, updatedNote = note.text">
                        <h3 class="text-s text-white font-bold truncate">{{  note.text.substring(0,50)  }}</h3>
                        <div class="leading-none truncate">
                            <span class="text-xs text-[#F4F4F5] mr-5">{{ new Date(note.updatedAt).toDateString() === new Date().toDateString() ? 'Today' : new Date(note.updatedAt).toLocaleDateString()}}</span>
                            <span class="text-xs text-[#D6D6D6]">{{  note.text.substring(50,100)  }}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div>
                <p class="text-xs font-bold text-[#fff] mt-15 mb-6">Earlier</p>
                <div class="ml-4 space-y-4">
                    <div v-for="note in earlierNotes" class="p-2 rounded-lg cursor-pointer" :class="{'bg-[#D84C4C]': note.id === selectedNote.id, 'hover:bg-[#D84C4C]/40': note.id !== selectedNote.id}" @click="selectedNote = note, updatedNote = note.text">
                        <h3 class="text-s text-white font-bold truncate">{{  note.text.substring(0,50)  }}</h3>
                        <div class="leading-none truncate">
                            <span class="text-xs text-[#F4F4F5] mr-5">{{ new Date(note.updatedAt).toDateString() === new Date().toDateString() ? 'Today' : new Date(note.updatedAt).toLocaleDateString()}}</span>
                            <span class="text-xs text-[#D6D6D6]">{{  note.text.substring(50,100)  }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="w-full flex flex-col">
            <div class="flex justify-between w-full items-start p-8">
                <button class="inline-flex items-center text-xs text-[#C2C2C5] hover:text-white font-bold space-x-2" @click="createNewNote"><createnote /><span>Create Note</span></button>
                <button class="text-[#6D6D73] hover:text-white " @click="logout">Logout</button>
            </div>

            <div class="px-16 mx-auto w-full flex-grow flex flex-col">
                <p class="text-[#929292]">{{ new Date(selectedNote.updatedAt).toLocaleDateString() }}</p>
                <textarea v-model="updatedNote" name="note" id="note" class="text-[#D4D4D4] my-4 w-full bg-transparent focus:outline-none resize-none flex-grow" @input="() => {
                    debouncedFn()
                    selectedNote.text = updatedNote
                }"></textarea>
                
            </div>
        </div>
    </div>
</template>

<script setup>
    import { useDebounceFn, useEventListener } from '@vueuse/core'
    const updatedNote = ref('')
    const notes = ref([])
    const selectedNote = ref({})
    definePageMeta({
        middleware: ['auth'],
    })

    function logout() {
        const jwtcookie = useCookie('DevNoteJWT')
        jwtcookie.value = null
        navigateTo('/login')
    }

    async function createNewNote() {
        try{
            const newNote = await $fetch (`/api/notes`, {
                method: 'POST',
            })

            notes.value.unshift(newNote)
            selectedNote.value = notes.value[0]
            updateNote.value = ''
        } catch (err) {
            console.log(err)
        }
    }

    const debouncedFn = useDebounceFn(async () => {
        await updateNote()
    }, 1000)


    async function updateNote() {
        try{
            await $fetch (`/api/notes/${selectedNote.value.id}`, {
                method: 'PATCH',
                body:{
                    updatedNote: updatedNote.value,
                }
                
            })
        } catch (err) {
            console.log(err)
        }
    }

    const todaysNotes = computed(() => {
            return notes.value.filter((note) => {
            const noteDate = new Date(note.updatedAt)
            return noteDate.toDateString() === new Date().toDateString()
        })
    })

    const earlierNotes = computed(() => {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)

            return notes.value.filter((note) => {
            const noteDate = new Date(note.updatedAt)
            return noteDate < yesterday
        })
    })

    onMounted(async () => {
        notes.value = await $fetch('/api/notes')

        notes.value.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        if (notes.value.length > 0) selectedNote.value = notes.value[0]
        else{
            await createNewNote()
            selectedNote.value = notes.value[0]
        }
        updatedNote.value = selectedNote.value.text
    })
</script>

