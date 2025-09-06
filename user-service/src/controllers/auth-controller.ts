import express, { Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { User } from '../database'
import { ApiError, encryptPassword, isPasswordMatch } from '../utils'
import config from '../config/config'
import { IUser } from '../database'

const jwtSecret = config.JWT_SECRET as string
const COOKIE_EXPIRATION_DAY = 90
const expirationDate = new Date(Date.now() + (COOKIE_EXPIRATION_DAY * 24 * 60 * 60 * 1000))

const cookieOption = {
    expire: expirationDate,
    secure: false,
    httpOnly: true
}

const register = async (request: Request, response: Response) => {
    try {
        const { name, email, password } = request.body;

        const userExist = await User.findOne({ email })

        if (userExist) {
            throw new ApiError(400, "User is already.")
        }

        const user = await User.create({
            name,
            email,
            password: await encryptPassword(password)
        })

        const userData = {
            id: user._id,
            name: user.name,
            email: user.email
        }

        return response.json({
            status: 200,
            message: 'User register Successfully.',
            data: userData
        })
    } catch (error: any) {
        return response.json({
            status: 500,
            message: error.message
        })
    }
}


const createSecretToken = async (user: IUser, response: Response) => {
    const { name, email, id } = user;

    const token = jwt.sign({ name, email, id }, jwtSecret, {
        expiresIn: "1d"
    })

    if (config.env === "production") cookieOption.secure = true;

    response.cookie("jwt", token, cookieOption)
}


const login = async (request: Request, response: Response) => {
    try {
        const { email, password } = request.body;

        const user = await User.findOne({ email }).select("+password")

        if (!user || !(await isPasswordMatch(password, user.password as string))) {
            throw new ApiError(400, "Incorrect email or password");
        }

        const token = await createSecretToken(user!, response);

        return response.json({
            status: 200,
            message: 'User logged in successfully.',
            token
        })

    } catch (error: any) {
        return response.json({
            status: 500,
            message: error.message,
        });
    }
}

export default {
    login,
    register
}