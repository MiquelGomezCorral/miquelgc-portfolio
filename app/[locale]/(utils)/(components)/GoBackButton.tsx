"use client"
import cn from 'classnames';
import { useRouter } from "next/navigation";
import { useBrowserPathname } from "@/app/[locale]/(utils)/(functions)/useBrowserPathname";
import { Icon } from '@/app/[locale]/(utils)/(components)/Icons';

export function GoBackButton(){
	const router = useRouter()
	const pathname = useBrowserPathname()
	const localePrefix = pathname.startsWith("/es") ? "/es" : ""
	const landingPath = localePrefix || "/"
	const projectsPath = `${localePrefix}/projects`
	const isLanding = pathname === "/" || pathname === "/es"
	const isProjectsDetail = pathname.startsWith(`${projectsPath}/`)

	const goBack = () => {
		// Read at click time: useSearchParams() would keep this button out of the prebuilt HTML.
		const fromProjects = new URLSearchParams(window.location.search).get("from") === "projects"
		router.push(isProjectsDetail && fromProjects ? projectsPath : landingPath)
	}

	return(
    <button
			className={cn("miquel-opacity",
				{"hidden": isLanding}
			)}
			onClick={goBack}
		>
			<Icon
				src={`go-back`}
				width={20}
				height={20}
				title={'go back'}
			/>
    </button>
	)
}
