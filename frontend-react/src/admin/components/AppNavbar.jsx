"use client";
import {
  Navbar,
  NavBody,
  NavItems,
  MobileNav,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "@/components/ui/resizable-navbar";
import UserProfile from './UserProfile';
import { useState } from "react";


function AppNavbar(){
  
   const navItems = [
    { name: "Dashboard",
      link: "/Dashboard",
    },
    {
      name: "Servicios",
      link: "/servicios/listado",
    },
    {
      name: "Personal",
      link: "/personal/listado",
    },
    {
      name: "Citas",
      link: "/citas",

    },
    { name: "Horario",
      link: "/horario",
    },
    { name: "Sedes",
      link: "/sedes/listado",
    },

  ];
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  return (
    <Navbar>
        {/* Desktop Navigation */}
        
        <NavBody  className=" bg-white dark:bg-neutral-900/50  backdrop-blur-sm border border-t-white-500 text-black">
        
          <NavItems items={navItems} />
       
          <div className="flex items-center gap-4">
            <UserProfile/>
          </div>
        </NavBody>

        {/* Mobile Navigation */}
        <MobileNav>
          <MobileNavHeader>
            <MobileNavToggle
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
          </MobileNavHeader>

          <MobileNavMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} >
            {navItems.map((item, idx) => (
              <a
                key={`mobile-link-${idx}`}
                href={item.link}
                onClick={() => setIsMobileMenuOpen(false)}
                className="relative text-neutral-600 dark:text-neutral-300 hover:bg-blue-50  ">
                <span className="block">{item.name}</span>
              </a>
              
            ))}
            
            <div className="flex w-full flex-col gap-4">
              <NavbarButton
                onClick={() => setIsMobileMenuOpen(false)}
                variant="primary"
                className="w-full">
                Login
              </NavbarButton>
              <NavbarButton
                onClick={() => setIsMobileMenuOpen(false)}
                variant="primary"
                className="w-full">
                Book a call
              </NavbarButton>
            </div>
          </MobileNavMenu>
          
        </MobileNav>
        
      </Navbar>
  )
}

export default AppNavbar;