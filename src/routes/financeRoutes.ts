import { Home, Wallet, User } from "lucide-react";
import type { IRoute } from "types/navigation";
const routes: IRoute[] = [
  { name: "Home", layout: "/finance", path: "/home", icon: Home },
  { name: "Commission queue", layout: "/finance", path: "/commissions", icon: Wallet },
  { name: "Profile", layout: "/finance", path: "/profile", icon: User },
];
export default routes;
