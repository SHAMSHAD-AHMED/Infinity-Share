import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";

import Landing        from "./pages/Landing";
import Upload         from "./pages/Upload";
import Dashboard      from "./pages/Dashboard";
import MyFiles        from "./pages/MyFiles";
import Transaction    from "./pages/Transaction";
import Subscription   from "./pages/Subscription";
import PublicFileView from "./components/landing/PublicFileView";
import { Toaster }    from "react-hot-toast";

const ProtectedRoute = ({ children }) => (
  <>
    <SignedIn>{children}</SignedIn>
    <SignedOut><RedirectToSignIn /></SignedOut>
  </>
);

const App = () => {
  return (
    <BrowserRouter>
      <Toaster />
      <Routes>
        <Route path="/"              element={<Landing />} />
        {/* Public share link — no auth required */}
        <Route path="/file/:fileId"  element={<PublicFileView />} />
        <Route path="/dashboard"     element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/upload"        element={<ProtectedRoute><Upload /></ProtectedRoute>} />
        <Route path="/my-files"      element={<ProtectedRoute><MyFiles /></ProtectedRoute>} />
        <Route path="/transaction"   element={<ProtectedRoute><Transaction /></ProtectedRoute>} />
        <Route path="/subscription"  element={<ProtectedRoute><Subscription /></ProtectedRoute>} />
        <Route path="/*"             element={<RedirectToSignIn />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
