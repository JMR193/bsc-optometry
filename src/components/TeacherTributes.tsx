import { motion } from 'motion/react';

const teachers = [
  {
    name: 'Vinod Sir',
    subject: 'Administration',
    message: 'Managing this batch has been a journey of its own. Your discipline and dedication have set a high bar.',
    image: 'https://picsum.photos/seed/vinod/200/200',
  },
  {
    name: 'Bhuvana Madam',
    subject: 'Optometry',
    message: 'Vision is the most precious gift. I am proud to see you all ready to protect and enhance it.',
    image: 'https://picsum.photos/seed/bhuvana/200/200',
  },
  {
    name: 'Alekhya Mam',
    subject: 'Pharmacy',
    message: 'Understanding the chemistry of healing is vital. You have shown great aptitude in your studies.',
    image: 'https://picsum.photos/seed/alekhya/200/200',
  },
  {
    name: 'Devi Mam',
    subject: 'Optometry',
    message: 'Clinical excellence comes with practice. Keep your focus sharp and your empathy sharper.',
    image: 'https://picsum.photos/seed/devi/200/200',
  },
  {
    name: 'Jaya Mam',
    subject: 'Microbiology',
    message: 'The smallest organisms can teach us the biggest lessons. Stay curious and keep exploring.',
    image: 'https://picsum.photos/seed/jaya/200/200',
  },
  {
    name: 'Komali Mam',
    subject: 'Biostatistics',
    message: 'Data tells a story. I hope you use your analytical skills to improve patient outcomes everywhere.',
    image: 'https://picsum.photos/seed/komali/200/200',
  },
  {
    name: 'Manjula Mam',
    subject: 'OBG',
    message: 'Healthcare is holistic. Your understanding of maternal and child health will serve you well.',
    image: 'https://picsum.photos/seed/manjula/200/200',
  },
  {
    name: 'Geethanjali Mam',
    subject: 'SPM',
    message: 'Social and Preventive Medicine is the backbone of public health. Lead with a community-first mindset.',
    image: 'https://picsum.photos/seed/geethanjali/200/200',
  },
];

export default function TeacherTributes() {
  return (
    <section className="py-32 px-4 bg-slate-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-black text-white tracking-tight">Our Guiding Lights</h2>
          <p className="text-slate-400 mt-4 max-w-2xl mx-auto">The mentors who shaped our vision and prepared us for the professional world.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {teachers.map((teacher, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -10 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative p-8 rounded-[3rem] bg-slate-900/40 border border-slate-800/50 backdrop-blur-xl flex flex-col items-center text-center group hover:border-blue-500/30 transition-all"
            >
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-0 group-hover:opacity-20 transition-opacity rounded-full" />
                <img
                  src={teacher.image}
                  alt={teacher.name}
                  className="relative w-24 h-24 rounded-full border-4 border-slate-800 object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-xl font-black text-white mb-1 tracking-tight">{teacher.name}</h3>
              <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
                <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest">{teacher.subject}</p>
              </div>
              <p className="text-slate-400 text-sm italic leading-relaxed font-medium">
                "{teacher.message}"
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
