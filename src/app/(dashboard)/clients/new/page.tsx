"use client"

import { useRouter } from "next/navigation"
import { ClientForm } from "@/components/ClientForm"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import type { ClientFormData } from "@/lib/validators/client"

export default function NewClientPage() {
  const router = useRouter()

  async function handleSubmit(data: ClientFormData) {
    try {
      const response = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        router.push("/clients")
        router.refresh()
      } else {
        const error = await response.json()
        alert(error.error || "Failed to create client")
      }
    } catch (error) {
      console.error("Error creating client:", error)
      alert("Failed to create client")
    }
  }

  function handleCancel() {
    router.push("/clients")
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>New Client</CardTitle>
          <CardDescription>
            Add a new client to your system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ClientForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            submitLabel="Create Client"
          />
        </CardContent>
      </Card>
    </div>
  )
}
