import { useNavigate } from 'react-router-dom'
import { SERVICES, DOCTORS } from '../../data/mockData'
import { SectionTag } from '../ui'

export function Hero() {
  const navigate = useNavigate()
  return (
    <section className="relative bg-gradient-to-br from-[#0d2b4e] via-[#1a5276] to-[#1a6b80] text-white overflow-hidden">
      <div className="absolute -right-32 -top-32 w-[500px] h-[500px] rounded-full bg-[#1abc9c] opacity-5 pointer-events-none" />
      <div className="max-w-6xl mx-auto px-6 py-20 sm:py-28 relative z-10">
        <div className="max-w-2xl">
          <span className="inline-block bg-[#1abc9c]/20 text-[#76d7c4] text-xs font-semibold tracking-widest uppercase px-4 py-2 rounded-full border border-[#1abc9c]/30 mb-6">● Trusted since 2010</span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight mb-6">
            Your <em className="not-italic text-[#1abc9c]">healthy smile</em> starts with the right care
          </h1>
          <p className="text-white/70 text-lg mb-10 font-light">Modern dental care tailored to you. Expert doctors, comfortable experience, and easy online booking.</p>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => navigate('/book')} className="bg-[#1abc9c] text-white font-medium px-8 py-3.5 rounded-full hover:bg-[#17a589] transition-all hover:-translate-y-1 text-base">Book an Appointment</button>
            <button onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })} className="bg-transparent text-white border border-white/30 font-medium px-8 py-3.5 rounded-full hover:bg-white/10 transition-all text-base">Our Services</button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mt-16 pt-10 border-t border-white/10">
          {[{ num: '12+', label: 'Years of excellence' }, { num: '8', label: 'Specialist doctors' }, { num: '4,800+', label: 'Happy patients' }, { num: '99%', label: 'Satisfaction rate' }].map(({ num, label }) => (
            <div key={label}>
              <div className="font-display text-3xl font-semibold text-[#1abc9c]">{num}</div>
              <div className="text-white/50 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ServicesSection() {
  const navigate = useNavigate()
  return (
    <section id="services" className="py-20 px-6 max-w-6xl mx-auto">
      <div className="text-center mb-14">
        <SectionTag>What We Offer</SectionTag>
        <h2 className="font-display text-3xl sm:text-4xl text-[#0d2b4e] font-semibold mb-3">Our Dental Services</h2>
        <p className="text-slate-500 max-w-md mx-auto">From routine checkups to advanced cosmetic procedures.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {SERVICES.map(s => (
          <div key={s.id} onClick={() => navigate('/book', { state: { serviceId: s.id } })}
            className="group bg-white border border-slate-200 rounded-xl p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[#76d7c4] relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[#1abc9c] to-[#1a5276] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            <div className="text-3xl mb-4">{s.icon}</div>
            <h3 className="font-semibold text-[#0d2b4e] mb-2">{s.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-5">{s.description}</p>
            <div className="flex items-center gap-3">
              <span className="text-[#1abc9c] font-semibold">${s.price}</span>
              <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full">{s.durationMinutes} min</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function DoctorsSection() {
  const navigate = useNavigate()
  return (
    <section id="doctors" className="py-20 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <SectionTag>Our Team</SectionTag>
          <h2 className="font-display text-3xl sm:text-4xl text-[#0d2b4e] font-semibold mb-3">Meet Our Specialists</h2>
          <p className="text-slate-500 max-w-md mx-auto">Board-certified professionals dedicated to your dental health.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DOCTORS.map(d => (
            <div key={d.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
              <div className="h-48 bg-gradient-to-br from-[#d5f5ef] to-[#edf2f7] flex items-center justify-center text-7xl">{d.emoji}</div>
              <div className="p-6">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#1abc9c] mb-1">{d.specialization}</p>
                <h3 className="font-display font-semibold text-[#0d2b4e] text-lg mb-2">{d.name}</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-5">{d.bio}</p>
                <button onClick={() => navigate('/book', { state: { doctorId: d.id } })} className="w-full bg-[#0d2b4e] text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#1a5276] transition-colors">
                  Book with {d.name.split(' ')[1]}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function WhyUs() {
  const items = [
    { icon: '🏆', title: 'Award-Winning Care', desc: 'Recognized for excellence in patient care.' },
    { icon: '🔬', title: 'Modern Technology', desc: 'Digital X-rays, 3D scans, and laser dentistry.' },
    { icon: '😌', title: 'Comfort First', desc: 'Sedation options for anxiety-free visits.' },
    { icon: '📱', title: 'Easy Booking', desc: 'Book appointments 24/7 from any device.' },
  ]
  return (
    <section className="py-20 px-6 bg-[#f7f9fc]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <SectionTag>Why Choose Us</SectionTag>
          <h2 className="font-display text-3xl sm:text-4xl text-[#0d2b4e] font-semibold">A different kind of dental practice</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map(({ icon, title, desc }) => (
            <div key={title} className="text-center p-6">
              <div className="text-4xl mb-4">{icon}</div>
              <h3 className="font-semibold text-[#0d2b4e] mb-2">{title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
