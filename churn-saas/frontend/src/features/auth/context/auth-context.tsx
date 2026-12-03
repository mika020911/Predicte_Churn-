'use client';
import type {
  LoginPayload,
  RegisterPayload,
  User,
} from "../types";

import {
  getMeApi,
  loginApi,
  registerAPI,
} from "../api/auth-api";
import { acceptInvitationApi } from "@/features/team/api/team-api";
import type { AcceptInvitationPayload } from "@/features/team/types";
import { WelcomeSplash } from "../components/welcome-splash";
import { createContext } from "react";
import { useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";

interface AuthContextType{
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (payload:LoginPayload) => Promise<void>;
    register: (payload:RegisterPayload) => Promise<void>;
    acceptInvitation: (payload: AcceptInvitationPayload) => Promise<void>;
    logout: () => void;
}

const AuthContext =createContext<AuthContextType | undefined>(undefined)

export function AuthProvider ({children}: {children: React.ReactNode}) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string |null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [welcome, setWelcome] = useState<{ name: string } | null>(null);
    const router = useRouter();

    const showWelcome = (fullName: string) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }
        const firstName = (fullName ?? "").trim().split(/\s+/)[0] ?? "";
        setWelcome({ name: firstName });
    };

    useEffect(()=> {
        const stroredToken = localStorage.getItem('churnsight_token');
        if (stroredToken){
            setToken(stroredToken);
            getMeApi(stroredToken)
            .then((userData)=>  setUser(userData))
            .catch(()=>{
                localStorage.removeItem('churnsight_token');
                setToken(null);
                setUser(null);
            })
            .finally(()=> setLoading(false)); 
        } else{
            setLoading(false);
        }
    },[]);

    const login = async (payload: LoginPayload)=>{
        const data = await loginApi(payload);
        localStorage.setItem('churnsight_token', data.access_token);
        setToken(data.access_token);
        const userData = await getMeApi(data.access_token);
        setUser(userData);
        showWelcome(userData.full_name);
        router.push('/dashboard');
    };
    
    const register = async(payload: RegisterPayload)=>{
        await registerAPI(payload);
//auto
        //await login ({email: payload.email, password:payload.password});
        router.push('/auth/login?success=account_created');

    };

    const acceptInvitation = async (payload: AcceptInvitationPayload) => {
        const data = await acceptInvitationApi(payload);
        localStorage.setItem('churnsight_token', data.access_token);
        setToken(data.access_token);
        const userData = await getMeApi(data.access_token);
        setUser(userData);
        showWelcome(userData.full_name);
        router.push('/dashboard');
    };

    const logout = ()=>{
        localStorage.removeItem('churnsight_token');
        setToken(null);
        setUser(null);
        router.push('/auth/login');

    };

    return(
        <AuthContext.Provider value={{user, token, loading, login, register, acceptInvitation, logout}}>
            {children}
            {welcome ? (
                <WelcomeSplash name={welcome.name} onDone={() => setWelcome(null)} />
            ) : null}
        </AuthContext.Provider>
    );
}
export function useAuth(){
    const context = useContext(AuthContext);
    if (!context){
        throw new Error("useAuth doit être utilisé au sein d'un AuthProvider")

    }
    return context;
}