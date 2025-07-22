import Agent from '@/components/Agent'
import React from 'react'

const page = () => {
  return (
    <>
      <h3>Interview Generation</h3>

      <Agent userName="Venkat" userId="user123" type="generate" />
    </>
  )
}

export default page
