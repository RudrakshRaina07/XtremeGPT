import jwt from "jsonwebtoken"
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/user.js";

const jwtVerify = asyncHandler(async (req, _, next) => {
        console.log("1. JWT middleware reached");

        console.log("Request Method:", req.method);
console.log("Request URL:", req.originalUrl);

    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer", "")

        console.log("2. Token exists:", !!token);
        if(!token){
            throw new ApiError(401, "Unauthorized request")
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_SECRET_TOKEN)
        const user = await User.findById(decodedToken?._id).select("-password -refreshToken")

        if(!user){
            throw new ApiError(401, "Invalid Access Token")
        }

        req.user = user
        next()

    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid Access Token")
    }
})

export default jwtVerify