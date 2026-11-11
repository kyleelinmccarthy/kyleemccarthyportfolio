import { Header } from '@/components/hud/Header'
import { IndexDrawerProvider } from '@/components/hud/IndexDrawer'
import { IndexList } from '@/components/hud/IndexList'
import { Legend } from '@/components/hud/Legend'
import { districts, places, tourOrder } from '@/content/world'

export default function HomePage() {
  return (
    <IndexDrawerProvider>
      <Header home />
      <main id="main">
        {/* Districts link to their island once the canvas exists; without JavaScript there is no island to turn to. */}
        <div data-covers-labels className="fixed bottom-9 left-10 z-[5] max-[820px]:bottom-[84px] max-[820px]:left-[26px] [html:not([data-js])_&]:hidden">
          <Legend districts={districts} places={places} />
        </div>
        <IndexList districts={districts} places={places} tourOrder={tourOrder} />
      </main>
    </IndexDrawerProvider>
  )
}
