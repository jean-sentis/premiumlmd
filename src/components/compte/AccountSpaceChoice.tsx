import { Link } from "react-router-dom";
import { Gavel, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SELLER_PATH } from "@/lib/seller-demo";

export default function AccountSpaceChoice() {
  return (
    <nav aria-label="Choisir votre espace client" className="flex justify-center gap-2 mb-8">
      <Button asChild className="min-w-32 gap-2">
        <Link to="/compte" aria-current="page"><Gavel className="h-4 w-4" aria-hidden="true" />Acheteur</Link>
      </Button>
      <Button asChild variant="outline" className="min-w-32 gap-2">
        <Link to={SELLER_PATH}><Package className="h-4 w-4" aria-hidden="true" />Vendeur</Link>
      </Button>
    </nav>
  );
}