
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-secondary to-background p-8">
      <div className="text-center max-w-md animate-fade-in">
        <img 
          src="https://i.imgur.com/DcwM6Qq.jpg" 
          alt="Capybara wearing sunglasses" 
          className="w-48 h-48 object-cover rounded-full border-4 border-harvest mx-auto mb-8"
        />
        
        <h1 className="text-4xl font-bold mb-4 text-harvest font-poppins">404</h1>
        <p className="text-xl text-foreground mb-6">
          Oops! This page has gone for a swim with the capybaras
        </p>
        <p className="text-muted-foreground mb-8">
          The page you're looking for doesn't exist or has been moved to another address.
        </p>
        
        <Button asChild className="inline-flex items-center">
          <a href="/">
            <Home className="mr-2 h-4 w-4" />
            Back to Home
          </a>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
