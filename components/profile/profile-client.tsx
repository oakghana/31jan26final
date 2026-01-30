"use client"

import React, { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { PasswordManagement } from "@/components/admin/password-management"

export const ProfileClient: React.FC<{ forcePasswordChange?: boolean }> = ({ forcePasswordChange }) => {
	const [loading, setLoading] = useState(true)
	const [firstName, setFirstName] = useState("")
	const [lastName, setLastName] = useState("")
	const [profileImageUrl, setProfileImageUrl] = useState("")
	const [message, setMessage] = useState<string | null>(null)

	useEffect(() => {
		let mounted = true
		;(async () => {
			try {
				const res = await fetch("/api/auth/current-user")
				const json = await res.json()
				if (!mounted) return
				if (json.success && json.user) {
					setFirstName(json.user.first_name || "")
					setLastName(json.user.last_name || "")
				}
			} catch (err) {
				setMessage("Failed to load profile")
			} finally {
				setLoading(false)
			}
		})()
		return () => {
			mounted = false
		}
	}, [])

	async function saveProfile() {
		setMessage(null)
		try {
			const res = await fetch("/api/auth/profile/update", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ first_name: firstName, last_name: lastName, profile_image_url: profileImageUrl }),
			})
			const json = await res.json()
			if (json.success) setMessage("Profile updated")
			else setMessage(json.error || "Update failed")
		} catch (err) {
			setMessage(String(err))
		}
	}

	if (loading) return <div>Loading profile...</div>

	return (
		<div className="space-y-4">
			{message && <div className="text-sm text-muted-foreground">{message}</div>}
			<div>
				<Label htmlFor="firstName">First name</Label>
				<Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
			</div>
			<div>
				<Label htmlFor="lastName">Last name</Label>
				<Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} />
			</div>
			<div>
				<Label htmlFor="profileImageUrl">Profile image URL</Label>
				<Input id="profileImageUrl" value={profileImageUrl} onChange={(e) => setProfileImageUrl(e.target.value)} />
			</div>
			<div className="flex gap-2">
				<Button onClick={saveProfile}>Save</Button>
			</div>

			{/* Inline password management UI for user */}
			<div className="mt-6">
				<PasswordManagement isAdmin={false} />
			</div>
		</div>
	)
}

export default ProfileClient

