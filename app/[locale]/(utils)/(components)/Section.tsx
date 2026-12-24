import cn from "classnames"

import { ButtonLink } from "@/app/[locale]/(utils)/(components)/ButtonsHeader";
import GlowingText from "@/app/[locale]/(utils)/(components)/GlowingText";
import { Icon } from "@/app/[locale]/(utils)/(components)/Icons";
import { Divider } from "@/app/[locale]/(utils)/(components)/Divider";


export function Section({id, title, iconName, link, classname, activeScale, ...props}:{id: string, title: string, iconName: string, link?: string, classname?: string, activeScale?: 'smallButtons' | 'bigButtons', children: React.ReactNode}){
  return(
    <section id={id} className={cn("w-full flex flex-col gap-6 group", classname)}>
      {
        link ? 
        <ButtonLink link={link} className="w-full" activeScale={activeScale}>
          <SectionHeader title={title} iconName={iconName} adjustIcon/>
        </ButtonLink>
        :
        <SectionHeader title={title} iconName={iconName}/>
      }
      {props.children}
    </section>
  )
}

const headerSizes = {
  small: { text: "text-2xl sm:text-3xl", icon: 32, iconWidth: "[&_img]:w-6 sm:[&_img]:w-8" },
  big: { text: "text-3xl sm:text-4xl lg:text-5xl", icon: 50, iconWidth: "[&_img]:w-8 sm:[&_img]:w-10 lg:[&_img]:w-[50px]" },
}

export function SectionHeader({title, iconName, adjustIcon, size = "big"}:{title: string, iconName: string, adjustIcon?: boolean, size?: keyof typeof headerSizes}){
  const { text, icon, iconWidth } = headerSizes[size]

  return(
    <header className={cn("w-full text-balance font-bold flex-col gap-4", text)}>{/*  border-b-2 border-b-miquel-white-200/50 */}
      <section className="flex w-full gap-4">
        <GlowingText className={cn("relative inline-block shrink-0", iconWidth)} adjust={adjustIcon}>
          <Icon
            src={iconName}
            width={icon}
            height={icon}
            type="color"
            title={title}
          />
        </GlowingText>
        {title}
      </section>

      <Divider />
    </header>
  )
}
