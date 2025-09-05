"use client"
import axios from "axios"
import { useEffect, useState } from "react"
import { Card, CardContent } from "../../../../../components/ui/card"
import { Button } from "../../../../../components/ui/button"
import Link from "next/link"

function EmailVerification({ params }) {
  const [isVerified, setIsVerified] = useState(null)
  const { token } = params

  useEffect(() => {
    const verify = async () => {
      try {
        const { data: verificationResponse } = await axios.post(`/api/auth/verify-email`, { token })
        if (verificationResponse.success) {
          setIsVerified(true)
        } else {
          setIsVerified(false)
        }
      } catch (error) {
        setIsVerified(false)
      }
    }

    verify()
  }, [token])

  return (
    <Card className="w-[400px]">
      <CardContent className="flex flex-col items-center gap-4">
        {isVerified === null ? (
          <h1 className="text-gray-500">Verifying your email...</h1>
        ) : isVerified ? (
          <>
            <video autoPlay loop muted playsInline width={200} height={200}>
              <source src="/verified.mp4" type="video/mp4" />
            </video>
            <h1 className="text-green-500 font-semibold">Email verification successful!</h1>
            <Button asChild>
              <Link href="/">Continue Shopping</Link>
            </Button>
          </>
        ) : (
          <>
            <video autoPlay loop muted playsInline width={200} height={200}>
              <source src="/verifyFail.mp4" type="video/mp4" />
            </video>
            <h1 className="text-red-500 font-semibold">Email verification failed!</h1>
            <Button asChild>
              <Link href="/">Continue Shopping</Link>
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default EmailVerification
