const AboutMe = ({ text }: { text: string }) => {
  return (
    <section id="about-me">
      <div className="text">
        <div className="welcome">Welcome,</div>
        <p>{text}</p>
      </div>
    </section>
  );
};

export default AboutMe;
