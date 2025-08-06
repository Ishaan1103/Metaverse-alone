export const InputComponent = ({
    type,
    children,
    onchange
}:{
    type:"text"|"password";
    children:string;
    onchange: (e:any)=>void
}) =>{
    return <div>
        <input placeholder={children} className="border-2 border-gray-300 rounded-lg w-full p-2 my-1 outline-none focus:border-blue-500" type={type} onChange={onchange} />
    </div>
}