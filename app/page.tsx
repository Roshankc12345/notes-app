"use client";

import { auth } from "./lib/firebase";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { useAuthState } from "react-firebase-hooks/auth";
import { useEffect, useState } from "react";

import { createNote } from "./lib/createNote";
import { watchNotes } from "./lib/listNotes";
import { updateNote } from "./lib/updateNote";
import { deleteNote } from "./lib/deleteNote";

export default function Home() {
  const [user] = useAuthState(auth);
  const [notes, setNotes] = useState<any[]>([]);

  // 🔐 Login
  const login = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  // 🔓 Logout
  const logout = async () => {
    await signOut(auth);
  };

  const deleteNoteHandler = async (id: string) => {
  if (!user) return;

  const confirmDelete = confirm("Delete this note?");
  if (!confirmDelete) return;

  await deleteNote(user.uid, id);
};
const shareNoteHandler = async (id: string) => {
  if (!user) return;

  const minutes = prompt("Share for how many minutes?");
  if (!minutes) return;

  const expiry = new Date(Date.now() + Number(minutes) * 60000);

  await updateNote(user.uid, id, {
    shared: true,
    shareExpiresAt: expiry,
  });

  alert("Note shared!");
};

const [search, setSearch] = useState("");

const updateNoteHandler = async (id: string, data: any) => {
  if (!user) return;

  await updateNote(user.uid, id, data);
};
  // 👀 Watch notes (real-time)
  useEffect(() => {
    if (!user) return;

    const unsub = watchNotes(user.uid, setNotes);
    return () => unsub();
  }, [user]);

  return (
    <div style={styles.container}>
      <div
  style={{
    background: "#fff",
    color: "#111",   // 👈 ADD THIS
    padding: 20,
    borderRadius: 12,
    width: 350,
  }}
>
        <h1 style={styles.title}>📝 Notes App</h1>

        {!user ? (
          <button style={styles.loginBtn} onClick={login}>
            Login with Google
          </button>
        ) : (
          <>
            <p style={styles.welcome}>Welcome, {user.email}</p>

            <div style={styles.actions}>
              <button
                style={styles.createBtn}
                onClick={() => createNote(user.uid)}
              >
                ➕ Create Note
              </button>

              <button style={styles.logoutBtn} onClick={logout}>
                Logout
              </button>
            </div>

            <hr style={{ margin: "20px 0" }} />
 <input
  placeholder="Search notes..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  style={{
    width: "100%",
    padding: "8px",
    marginBottom: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    color: "#000",        // 👈 ADD
    background: "#fff",   // 👈 ADD
  }}
/>

<ul style={styles.list}>
  {notes
  .filter((n) =>
    n.title?.toLowerCase().includes(search.toLowerCase()) ||
    n.body?.toLowerCase().includes(search.toLowerCase())
  )
  .map((n) => (
    <li key={n.id} style={styles.note}>
      
      {/* TITLE */}
     <input
  value={n.title}
  onChange={(e) =>
    updateNoteHandler(n.id, { title: e.target.value })
  }
  style={{
    width: "100%",
    padding: "8px",
    marginBottom: "8px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    color: "#000",        // 👈 ADD
    background: "#fff",   // 👈 ADD
  }}
/>
      {/* BODY */}
     <textarea
  value={n.body}
  onChange={(e) =>
    updateNoteHandler(n.id, { body: e.target.value })
  }
  style={{
    width: "100%",
    padding: "8px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    color: "#000",        // 👈 ADD
    background: "#fff",   // 👈 ADD
  }}
/>
      <button
  style={{
    marginTop: 8,
    background: "#e53e3e",
    color: "#fff",
    border: "none",
    padding: "6px 10px",
    borderRadius: "5px",
    cursor: "pointer",
  }}
  onClick={() => deleteNoteHandler(n.id)}
>
  Delete
</button>
<button
  style={{
    marginTop: 8,
    background: "#3182ce",
    color: "#fff",
    border: "none",
    padding: "6px 10px",
    borderRadius: "5px",
    cursor: "pointer",
  }}
  onClick={() => shareNoteHandler(n.id)}
>
  Share
</button>

    </li>
  ))}
</ul>
          </>
        )}
      </div>
    </div>
  );
}

// 🎨 Simple UI styles
const styles: any = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
  },
  input: {
  width: "100%",
  padding: "8px",
  marginBottom: "8px",
  borderRadius: "6px",
  border: "1px solid #ccc",
},

textarea: {
  width: "100%",
  padding: "8px",
  borderRadius: "6px",
  border: "1px solid #ccc",
  minHeight: "60px",
},
  card: {
    background: "#fff",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
    width: "350px",
    textAlign: "center",
  },
  title: {
    marginBottom: "20px",
  },
  welcome: {
    marginBottom: "15px",
    fontWeight: "500",
  },
  actions: {
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
  },
  loginBtn: {
    padding: "10px",
    width: "100%",
    background: "#4285F4",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  logoutBtn: {
    padding: "10px",
    flex: 1,
    background: "#e53e3e",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  createBtn: {
    padding: "10px",
    flex: 1,
    background: "#38a169",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  
  list: {
    listStyle: "none",
    padding: 0,
    marginTop: "10px",
  },
  note: {
    padding: "10px",
    background: "#f1f1f1",
    marginBottom: "8px",
    borderRadius: "6px",
  },
};