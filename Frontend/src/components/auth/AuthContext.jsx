import { createContext, useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import axios from "axios";

export const AuthContext = createContext()

export const AuthProvider = ({children}) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const checkAuth = async () => {
            console.log("1. Starting authentication check");

        try {
            console.log("2. Sending current-user request");

            const response = await axiosInstance.get("/user/current-user")
             console.log("3. Authentication response:", response.data);
            setUser(response.data.data)
        } catch (error) {
            console.log("4. Authentication failed:", error.message);
            console.log("Auth error:", error.response?.data || error.message);
            setUser(null)
        } finally{
            setLoading(false)
        }
    }

    useEffect(() => {
        checkAuth()
    }, [])

    const register = async(formData) => {
        try {
            setLoading(true)
            const response = await axiosInstance.post("/user/register", formData)
            
            return response.data

        } catch (error) {
            throw error
        } finally{
            setLoading(false)
        }
    }

    const login = async (formData) => {
        try {
            setLoading(true)

            const response = await axiosInstance.post("/user/login", formData)

            setUser(response.data.data.user)

            return response.data
        } catch (error) {
            throw error
        } finally{
            setLoading(false)
        }
    }

    const logout = async () => {
        try {
            await axiosInstance.post("/user/logout")

            setUser(null)
        } catch (error) {
            throw error
        }
    };

    return (
        <AuthContext.Provider value={{user, setUser, loading, register, login, logout, checkAuth}}>{children}</AuthContext.Provider>
    )
}
