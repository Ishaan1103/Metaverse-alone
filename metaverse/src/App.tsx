
import {BrowserRouter, Route, Routes} from "react-router-dom"
import { HomePage } from "./pages/HomePage"
import { Signup } from "./pages/Signup"
import { SignIn } from "./pages/Signin"
import { Dashboard } from "./pages/Dashboard"
function App() {
  return <div className="">
      <BrowserRouter>
        <Routes>
          <Route index element={<HomePage/>} />
          <Route path="/signup" element={<Signup/>} />
          <Route path="/signin" element={<SignIn/>} />
          <Route path="/dashboard" element={<Dashboard/>} />
        </Routes>
      </BrowserRouter>
    </div>
}

export default App
