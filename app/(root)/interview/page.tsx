import Agent from '@/components/Agent'
import { getCurrentUser } from '@/lib/actions/auth.action'
import React from 'react'
import { redirect } from 'next/navigation'

const page = async() => {
const user = await getCurrentUser();

console.log('Interview page - Current user:', user);
console.log('User ID being passed to Agent:', user?.id);

// Redirect to login if user is not authenticated
if (!user) {
  redirect('/signin');
}

  return (
    <>
      <h3>Interview Generation</h3>
      <div className="mb-4 p-4 bg-gray-100 rounded">
        <p><strong>User:</strong> {user.name}</p>
        <p><strong>User ID:</strong> {user.id}</p>
      </div>
      <Agent userName={user?.name} userId={user?.id} type="generate" />
    </>
  )
}

export default page
