import { useState } from "react";
import { ButtonComponent } from "./ButtonComponent"
import { InputComponent } from "./InputComponent"
import { SignUpRoute } from "../routes";
import { useNavigate } from "react-router-dom";

export const SignupComponent = () =>{
    const navigate = useNavigate();
    const [email,setEmail] = useState<string>("");
    const [password,setPassword] = useState<string>("");
    const [confirmPassword,setConfirmPassword] = useState<string>("");
    return <div className="flex flex-col items-center justify-evenly w-96 h-96 bg-white border-2 border-white rounded-xl px-5 shadow-lg">
        <div className="text-2xl text-blue-700 font-bold p-1.5">
            Metaverse
        </div>
        <div className="text-lg text-gray-600 font-semibold p-1.5 w-full">
        <div className="w-full font-medium">
            Email
            <InputComponent type="text" onchange={e=> setEmail(e.target.value)}>
                Enter you email
            </InputComponent>
        </div >
        <div className="w-full font-medium">
            password
            <InputComponent type="password" onchange={e => setPassword(e.target.value)}>
                Enter your password
            </InputComponent>
        </div>
        <div className="w-full font-medium">
            confirm password
            <InputComponent type="password" onchange={e => setConfirmPassword(e.target.value)}>
                Enter your password Again
            </InputComponent>
        </div>
        </div>
        <div className="w-full flex justify-center items-center">
            <ButtonComponent onClick={async()=>{
                if(password !== confirmPassword){
                    alert('Please Enter same password')
                    return;
                }
                const res = await SignUpRoute(email,password);
                if(res.status === 200){
                    navigate("/signin");
                } else {
                    alert("Signup failed: " + res.data.message);
                }   
            }}>
                Signup
            </ButtonComponent>
        </div>
    </div>
}