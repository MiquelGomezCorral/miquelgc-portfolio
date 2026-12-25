
import { Photo } from "@/app/[locale]/(utils)/(components)/Photo";
import { LinkPreviewTrigger } from "@/app/[locale]/(utils)/(components)/LinkPreview";
import { DownloadCV } from "@/app/[locale]/(utils)/(components)/Utils";
import GlowingText from "@/app/[locale]/(utils)/(components)/GlowingText";
import { WritingText } from "@/app/[locale]/(utils)/(components)/TypingText";
import { qualitiesEN, qualitiesES} from "@/app/[locale]/(utils)/(constants)/infosSection.text"
import { IconGlowingLink, IconCopy, IconGlowingCopy, IconGlowingButton } from "@/app/[locale]/(utils)/(components)/Icons";
import { Location, Email, Github, GithubLink, Linkedin, LinkedinLink, Curriculum, CurriculumSiglas, Youtube, YoutubeLink } from "@/app/[locale]/(utils)/(constants)/constants.text.d"

import initTranslations from "@/app/i18n"
import { infoSectionNameSpaces } from "@/app/[locale]/(utils)/(constants)/nameSpaces.d"

const i18nNamespaces = infoSectionNameSpaces

export default async function InfoSection({ params }: { params: { locale: string } }) {
  const {t} = await initTranslations(params.locale, i18nNamespaces)

  return (
    <section id="Info-Section" className='w-full flex flex-wrap justify-center items-center gap-x-4 gap-y-6 lg:flex-nowrap lg:flex-col xl:flex-row-reverse lg:justify-between lg:gap-24 xl:gap-10'>
      <Photo />

      <aside className="contents lg:flex flex-col gap-6 max-w-3xl lg:text-center xl:text-start">
        {/* Below lg: takes the room beside the photo, never more than its longest line, so the pair centres */}
        <div className="flex min-w-0 max-w-max flex-1 flex-col gap-1 lg:contents">
          <h1 className='text-3xl sm:text-5xl text-balance flex flex-col lg:flex-row justify-center xl:justify-start gap-1 lg:gap-4 font-bold'>
            {t("salute")} <GlowingText>Miquel Gómez!</GlowingText>
          </h1>
          <h2 className="text-lg sm:text-2xl flex flex-wrap lg:flex-nowrap items-center lg:justify-center xl:justify-start gap-x-2 lg:gap-2 text-nowrap lg:overflow-hidden">
            {t("student")}
            <GlowingText className="max-lg:min-w-[7.1em]">
              <WritingText list={params.locale === "en" ? qualitiesEN : qualitiesES}/> <WritingBar />
            </GlowingText>
          </h2>
        </div>
        <p className="max-lg:basis-full max-lg:order-last text-sm sm:text-base text-miquel-white-500 flex flex-col gap-2">
          <span className="max-lg:-mt-3 max-lg:-mb-2 max-lg:self-center">
            <IconCopy
              src="location-pin" title={Location}
              width={20} height={20}
              copyText={Location}
              text={Location}
              className="max-lg:min-h-11"
            />
          </span>

          <span className="max-lg:max-w-3xl">
            {t("description").split(/(\*\*[^*]+\*\*)/).map((part: string, i: number) =>
              part.startsWith('**') && part.endsWith('**')
                ? <span key={i} className="font-bold text-miquel-white-200">{part.slice(2, -2)}</span>
                : part
            )}
          </span>
        </p>


        <footer className="max-lg:basis-full flex flex-wrap gap-2 justify-center xl:justify-start lg:gap-4">
          <LinkPreviewTrigger kind="cv" className="inline-flex max-w-44">
            <DownloadCV>
              <IconGlowingButton
                src="download-document" title={Curriculum}
                width={20} height={20}
                text={<span><span className="hidden min-[384px]:max-lg:inline">{t("download")} </span>{CurriculumSiglas}</span>}
                solid
              />
            </DownloadCV>
          </LinkPreviewTrigger>
          <LinkPreviewTrigger kind="email">
            <IconGlowingCopy
              src="email" title={Email}
              width={20} height={20}
              copyText={Email}
              text={<span className="max-lg:sr-only">{Email}</span>}
            />
          </LinkPreviewTrigger>
          <LinkPreviewTrigger kind="linkedin">
            <IconGlowingLink
              src="linkedin" title={Linkedin}
              width={20} height={20}
              link={LinkedinLink}
              blank
            />
          </LinkPreviewTrigger>
          <LinkPreviewTrigger kind="github">
            <IconGlowingLink
              src="github" title={Github}
              width={20} height={20}
              link={GithubLink}
              blank type="tech-white"
            />
          </LinkPreviewTrigger>
          <LinkPreviewTrigger kind="youtube">
            <IconGlowingLink
              src="youtube" title={Youtube}
              width={20} height={20}
              link={YoutubeLink}
              blank type="white"
            />
          </LinkPreviewTrigger>
        </footer>
      </aside>
    </section>
  )
}

function WritingBar() {
  return (
    <span className="duration-200 animate-fade-in-out">
      |
    </span>
  )
}

