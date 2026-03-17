// import React from "react";

// // Chakra imports
// import { Flex, useColorModeValue } from "@chakra-ui/react";

// // Custom components
// import SidebarLogo from "assets/img/sidebar_logo.JPG";
// import { HSeparator } from "components/separator/Separator";

// export function SidebarBrand() {
//   //   Chakra color mode
//   let logoColor = useColorModeValue("navy.700", "white");

//   return (
//     <Flex align='center' direction='column'>
//       <img src={SidebarLogo} className="w-[300px] my-[20px]"/>
//       <HSeparator mb='20px' />
//     </Flex>
//   );
// }

// export default SidebarBrand;
import React, { useEffect, useState } from "react";
import { Flex, useColorModeValue } from "@chakra-ui/react";
import HorizonLogo from "assets/img/sidebar_logo.JPG";
import { HSeparator } from "components/separator/Separator";

export function SidebarBrand() {
  const [logoSrc, setLogoSrc] = useState(HorizonLogo);
  
  useEffect(() => {
    const userType = localStorage.getItem('type');
    const storedLogo = localStorage.getItem('logo');
    
    // For SuperAdmin and SuperAdmin2, use default logo
    if (userType === 'SuperAdmin' || userType === 'SuperAdmin2') {
      setLogoSrc(HorizonLogo);
    } 
    // For other roles, use the logo from localStorage if available
    else if (storedLogo) {
      setLogoSrc(storedLogo);
    }
  }, []);

  return (
    <Flex align='center' direction='column'>
      <img src={logoSrc} className="w-[300px] my-[20px]" alt="Logo"/>
      <HSeparator mb='20px' />
    </Flex>
  );
}

export default SidebarBrand;
