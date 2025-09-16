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
import {Scorecard} from "../components/Scorecard";
import { useState } from "react";
import UserProfile from '../components/UserProfile';
import {BarChartGradient} from './Deshboard/BarChartGradient';
import { BarChartLine } from "./Deshboard/BarChartLine";

export function Dashboard() {
  const navItems = [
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
    <div className="relative w-full min-h-screen bg-gray-200 dark:bg-black from-white-100 to-white-200">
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
      <div className="flex justify-center items-center px-4 mt-10 grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        <Scorecard />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div  className="dark:bg-[#1c1d1e] bg-white text-white p-4 rounded-lg m-4 border border-white/10">
         <BarChartGradient/>
        </div>
        <div className="dark:bg-[#1c1d1e] bg-white text-white p-4 rounded-lg m-4  border border-white/10">
         <BarChartGradient/>
      </div>
        <div className="dark:bg-[#1c1d1e] bg-white text-white p-4 rounded-lg m-4 md:col-span-2  border border-white/10">
          <BarChartLine/>
        </div>
      </div>

    </div>
  );
}

