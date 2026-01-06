"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ClientForm } from "@/components/ClientForm"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import type { ClientFormData } from "@/lib/validators/client"

export default function EditClientPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [client, setClient] = useState<ClientFormData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchClient()
  }, [])

  async function fetchClient() {
    try {
      const response = await fetch(`/api/clients/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setClient(data)
      } else {
        alert("Client not found")
        router.push("/clients")
      }
    } catch (error) {
      console.error("Error fetching client:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(data: ClientFormData) {
    try {
      const response = await fetch(`/api/clients/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        router.push("/clients")
        router.refresh()
      } else {
        const error = await response.json()
        alert(error.error || "Failed to update client")
      }
    } catch (error) {
      console.error("Error updating client:", error)
      alert("Failed to update client")
    }
  }

  function handleCancel() {
    router.push("/clients")
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">Loading client...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!client) {
    return null
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Edit Client</CardTitle>
          <CardDescription>
            Update client information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ClientForm
            defaultValues={client}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            submitLabel="Update Client"
          />
        </CardContent>
      </Card>
    </div>
  )
}
