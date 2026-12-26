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
            if(error.response?.status !== 401){
                console.error("Auth error:", error.response?.data || error.message);
            }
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
            const response = await axiosInstance.post("/user/logout")

            setUser(null)
            return response.data
        } catch (error) {
            console.error("Logout error:", error.response?.data || error.message);
            throw error
        }
    };

    return (
        <AuthContext.Provider value={{user, setUser, loading, register, login, logout, checkAuth}}>{children}</AuthContext.Provider>
    )
}
