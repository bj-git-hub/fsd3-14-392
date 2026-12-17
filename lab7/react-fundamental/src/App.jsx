// function must return single element
// <></>: fragments can be used to group multiple elements.
//component: any 25 function returns HTML directly
//component: can be called as an HTML tag
//components first letter must be capitalized
//the tag must be closed

import { useState } from "react";
import BookList from "./components/BookList";
import MyButton from "./components/MyButton";
import DecreaseButton from "./components/DecreaseButton";
import Products from "./components/Products";
import Login from "./components/Login";




export default function App() {
  
  return( 
  <>
  {/* <h1>Hello React</h1>
  <MyButton/>
  <h1></h1>
  <DecreaseButton/>
  <h1></h1> */}
  {/* <Products/> */}
  <Login/>
  </>
  )

}


