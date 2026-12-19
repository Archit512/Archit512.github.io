/**
 * Everything personal on the homepage lives here.
 * Leave a string or list empty and that part of the page is hidden.
 */
export const profile = {
  greeting: "Hi, I’m Archit.",
  headline: "I like turning real problems into software that learns, sees and decides.",
  intro:
    "I’m a Computer Science undergraduate at MNNIT Allahabad, graduating in 2028. I work across machine learning, computer vision, drone mapping and optimization.",

  /** Put the file in public/ and write its name here, e.g. "/me.jpg". */
  photo: "",

  about: [
    "I grew up in Udaipur and moved to Prayagraj to study computer science. What I enjoy most is taking a messy problem and getting something that runs: recognising faces from a webcam, flying simulated drones to map an area, working out how much stock to keep, or training a model without moving anyone’s private data.",
  ] as string[],

  now: ["A research paper from my federated learning work, under review for publication"] as string[],

  journey: [
    {
      when: "Jun–Aug 2026",
      title: "Def-Space Summer Intern, BSERC",
      detail: "Built a secure framework for collecting sensitive data and building models automatically.",
    },
    { when: "2024 – 2028", title: "B.Tech CSE, MNNIT Allahabad", detail: "CPI 7.79" },
    { when: "2024", title: "MDS Public School, Udaipur", detail: "Class XII, 92.2%" },
  ],

  toolbox: [
    { label: "Languages", items: "Python, C++, C, SQL" },
    { label: "ML and vision", items: "PyTorch, FLWR, scikit-learn, OpenCV, MediaPipe, AirSim" },
    { label: "Libraries", items: "NumPy, SciPy, Streamlit, PuLP" },
    { label: "Tools", items: "Git, GitHub, VS Code, AWS, Agisoft Metashape" },
    {
      label: "Computer science",
      items:
        "Data Structures & Algorithms, Operating Systems, Database Management Systems, Computer Networking, Cryptography & Network Security, Object-Oriented Programming, Artificial Intelligence, Machine Learning, Deep Learning, Computer Vision, Federated Learning",
    },
  ],

  /** Used by the chat. */
  coursework:
    "Data Structures and Algorithms, Machine Learning, Artificial Intelligence, Database Management Systems, Operating Systems, Object-Oriented Programming",

  beyond: {
    text: "",
    /** Files in public/, each with a short description for screen readers. */
    photos: [] as { src: string; alt: string }[],
  },

  contact: "If you’re hiring or want to build something together, I’d like to hear from you.",
};
