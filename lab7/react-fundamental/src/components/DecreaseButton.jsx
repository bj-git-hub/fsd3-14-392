import React, { useState } from 'react'

const DecreaseButton = () => {
    const [counter, setCounter] = useState(1)
    function handleClick(){
        setCounter(counter-1);
    }
  return (
    <div>
      <button style={{height: "75px", width: "275px", fontSize: "1.5rem", fontWeight: "bold"} }
       onClick={handleClick}>Decrease Counter {counter}</button>
    </div>
  )
}

export default DecreaseButton
