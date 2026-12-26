import profile from './profile.json'
import nano from '../art/nano-study.svg'
import survey from '../art/survey-study.svg'
import photo from '../art/elora.jpg'
import pdf from './Esrat-Jahan-Elora-CV.pdf?url'

const images=[nano,survey]
export const portfolio={
  ...profile,photo,pdf,
  projects:profile.projects.map((item,i)=>({...item,image:images[i]}))
}
