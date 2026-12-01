import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { usePortalSession } from "@/contexts/PortalContext";
export default function AddPeoplePanel() {
  const { token, user } = usePortalSession();
  const [role, setRole] = useState<"teacher" | "student" | "parent" | "staff">(
    "teacher"
  );
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [picture, setPicture] = useState<File | null>(null);
  const [picturePreview, setPicturePreview] = useState("");
  const [notice, setNotice] = useState("");
  const usernameCheck = trpc.portal.checkUsernameAvailability.useQuery(
    { username },
    { enabled: username.trim().length >= 3 }
  );
  const uploadPicture = trpc.portal.uploadUserProfilePicture.useMutation();
  const create = trpc.portal.createUser.useMutation({
    onSuccess: async created => {
      try {
        if (picture && token) {
          const dataBase64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () =>
              reject(new Error("Could not read the profile picture."));
            reader.readAsDataURL(picture);
          });
          await uploadPicture.mutateAsync({
            token,
            userId: created.id,
            fileName: picture.name,
            mimeType: picture.type as "image/png" | "image/jpeg" | "image/webp",
            dataBase64,
          });
        }
        setName("");
        setUsername("");
        setPassword("");
        setEmail("");
        setPhone("");
        setAddress("");
        setPicture(null);
        setPicturePreview("");
        setNotice("Person added successfully.");
      } catch (error) {
        setNotice(
          error instanceof Error
            ? `Person created, but picture upload failed: ${error.message}`
            : "Person created, but picture upload failed."
        );
      }
    },
    onError: error => setNotice(error.message),
  });
  if (!user || !["admin", "super_admin"].includes(user.role)) return null;
  return (
    <Card
      className="mt-5 border-0 bg-white shadow-sm"
      aria-labelledby="add-people-title"
    >
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[.18em] text-emerald-700">
              People management
            </p>
            <CardTitle id="add-people-title" className="mt-2 text-xl">
              Add People
            </CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Create a school account for a teacher, student, parent, or staff
              member.
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            Administrator only
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-3"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              create.mutate({
                token,
                name,
                username,
                password,
                email: email || undefined,
                phone: phone || undefined,
                address: address || undefined,
                role,
                permissionProfile: "standard",
              });
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              required
              minLength={3}
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="Full name"
              aria-label="Full name"
            />
            <select
              value={role}
              onChange={event => setRole(event.target.value as typeof role)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
              aria-label="Person role"
            >
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
              <option value="parent">Parent</option>
              <option value="staff">Staff</option>
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Input
                required
                minLength={3}
                value={username}
                onChange={event =>
                  setUsername(
                    event.target.value.toLowerCase().replace(/\s/g, "")
                  )
                }
                placeholder="Username"
                aria-label="Username"
              />
              {username.length >= 3 && (
                <p
                  className={`mt-1 text-xs font-semibold ${usernameCheck.isLoading ? "text-slate-500" : usernameCheck.data?.available ? "text-emerald-700" : "text-rose-700"}`}
                >
                  {usernameCheck.isLoading
                    ? "Checking username…"
                    : usernameCheck.data?.available
                      ? "Username is available"
                      : "Username is already in use"}
                </p>
              )}
            </div>
            <Input
              required
              minLength={8}
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Temporary password"
              aria-label="Temporary password"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="Email address (optional)"
              aria-label="Email address"
            />
            <Input
              value={phone}
              onChange={event => setPhone(event.target.value)}
              placeholder="Phone number (optional)"
              aria-label="Phone number"
            />
          </div>
          <Input
            value={address}
            onChange={event => setAddress(event.target.value)}
            placeholder="Home or contact address (optional)"
            aria-label="Contact address"
          />
          <label className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 p-3 text-sm font-semibold text-slate-700">
            Profile picture (optional)
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="mt-2 block w-full text-xs"
              aria-label="Profile picture"
              onChange={event => {
                const file = event.target.files?.[0] ?? null;
                if (!file) return;
                if (file.size > 5 * 1024 * 1024) {
                  setNotice("Profile pictures must be 5 MB or smaller.");
                  return;
                }
                setPicture(file);
                setPicturePreview(URL.createObjectURL(file));
              }}
            />
            {picturePreview && (
              <img
                src={picturePreview}
                alt="Selected profile preview"
                className="mt-3 h-16 w-16 rounded-xl object-cover"
              />
            )}
          </label>
          <Button
            type="submit"
            disabled={
              create.isPending || usernameCheck.data?.available === false
            }
            className="bg-emerald-700"
          >
            {create.isPending ? "Adding person…" : "Add person"}
          </Button>
        </form>
        {notice && (
          <p
            className={`mt-3 rounded-xl p-3 text-sm font-semibold ${notice.toLowerCase().includes("success") ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"}`}
            role="status"
          >
            {notice}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
