import React from 'react'
import { useSearchParams, Navigate } from 'react-router-dom'
import { verifyUserAPI } from '~/apis'
import { useEffect } from 'react'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'

function AccountVerification() {
  let [searchParams] = useSearchParams()
  // const email = searchParams.get('email')
  // const token = searchParams.get('token')
  const { email, token } = Object.fromEntries(searchParams.entries())
  const [verified, setVerified] = React.useState(false)
  useEffect(() => {
    if (email && token) {
      verifyUserAPI({ email, token }).then(() => { setVerified(true) })
    }
  }, [email, token])

  if (!email || !token) {
    return (
      <Navigate to="/404" />
    )
  }
  if (!verified) {
    return <PageLoadingSpinner caption="Verifying your account..." />
  }
  return ( 
    <Navigate to={`/login?verifiedEmail=${email}`} replace={true} />
  )
}

export default AccountVerification
