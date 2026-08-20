import React from 'react'
import './Output.css'
const Output = ({output}) => {
  
  return (
    <div className='outputText' aria-label='Previous result'>{output}</div>
  )
}

export default Output