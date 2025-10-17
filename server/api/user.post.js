import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import validator from 'validator';
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
    try{
        const body = await readBody(event)
        if (!validator.isEmail(body.email)){
            throw createError({
                statusCode: 400,
                message: 'Invalid Email address, please enter again.',
            })
        }

        if (!validator.isStrongPassword(body.password,{minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1})){
            throw createError({
                statusCode: 400,
                message: 'Your password is weak, change it to make it strong.',
            })
        }

        const salt = await bcrypt.genSalt(10)
        const passwordhash = await bcrypt.hash(body.password, salt)

        const user = await prisma.user.create({
            data: {
                email: body.email,
                password: passwordhash,
                salt: salt,
            },
        })

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET)

        setCookie(event, 'DevNoteJWT', token)

        return { data: 'SUCCESS' }
    } catch (error) {
        console.log(error.code)
        if (error.code === 'P2002'){
            throw createError({
                statusCode: 409,
                message: 'An email with the same address already exists.',
            })
        }
        throw error
    }

})
