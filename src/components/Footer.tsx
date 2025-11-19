import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border py-12 px-4">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-xl font-bold mb-4 text-primary">Contact Us</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground">
                  123 Combat Lane<br />
                  Tactical City, TC 12345
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">info@tacticalcombatzone.com</span>
              </div>
            </div>
          </div>

          <div>
          <h3 className="text-xl font-bold mb-4 text-primary">Opening Hours</h3>
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-semibold text-foreground mb-1">Monday - Tuesday</p>
                  <p>Closed</p>
                  <p className="font-semibold text-foreground mt-2 mb-1">Wednesday - Sunday</p>
                  <p>12:00 PM - 6:30 PM</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4 text-primary">Quick Links</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-primary transition-colors">Safety Guidelines</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors">Group Events</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors">Equipment Rental</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors">FAQs</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors">Terms & Conditions</a>
              </li>
              <li>
                <Link to="/login" className="hover:text-primary transition-colors">Admin Login</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>© 2025 Tactical Combat Zone. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;