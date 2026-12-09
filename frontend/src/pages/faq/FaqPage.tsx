import React from 'react';
import { HelpCircle, MessageSquare } from 'lucide-react';
import { PageHero } from '../../app/components/PageHero';
import { FadeUp } from '../../app/components/FadeUp';
import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatPanelTitle } from '../../app/components/MatAccordion';
import { MatButton } from '../../app/components/MatButton';
import './FaqPage.scss';

const FAQS = [
  {
    question: "Serve l'impegnativa del medico per la prima visita?",
    answer:
      "No, per il primo colloquio conoscitivo e la valutazione logopedica privata non è strettamente necessaria l'impegnativa del pediatra o del medico curante. Tuttavia, è sempre molto utile portare con sé ogni eventuale referto o documento clinico pregresso.",
  },
  {
    question: "Quanto dura una seduta o il percorso logopedico?",
    answer:
      "La singola seduta di trattamento ha una durata standard compresa tra 45 minuti e 1 ora. La durata complessiva del percorso terapeutico è personalizzata e varia in base agli obiettivi concordati in fase di restituzione della valutazione e alla risposta individuale.",
  },
  {
    question: "Si possono svolgere consulenze o sedute online?",
    answer:
      "Sì per il primo colloquio anamnestico/conoscitivo, per gli incontri di monitoraggio con i genitori e per i raccordi con gli insegnanti e l'equipe scolastica. No per il trattamento diretto riabilitativo con i bambini, che richiede la presenza fisica in studio per l'efficacia delle stimolazioni fono-articolatorie e miofunzionali.",
  },
  {
    question: "Come si articola la valutazione iniziale?",
    answer:
      "Osservazione clinica e somministrazione di test standardizzati, seguita da colloquio di restituzione con relazione scritta dettagliata.",
  },
  {
    question: "Come viene coinvolta la scuola nel percorso di un bambino?",
    answer:
      "Con il consenso dei genitori, mantengo un dialogo costante con gli insegnanti mediante incontri dedicati o scambi via email/telefono, per condividere strategie inclusive e monitorare i progressi anche in classe.",
  },
];

export function FaqPage() {
  return (
    <div className="faq-page">
      <PageHero
        title="Domande Frequenti"
        subtitle="Tutto quello che è utile sapere prima di iniziare un percorso logopedico insieme."
      />

      <FadeUp className="faq-container">
        <div className="faq-intro-header">
          <h2>Hai dei dubbi sul percorso?</h2>
          <p>
            Ecco le risposte alle domande che genitori e pazienti pongono più frequentemente prima di fissare un primo appuntamento.
          </p>
        </div>

        <MatAccordion className="custom-accordion">
          {FAQS.map((faq, index) => (
            <MatExpansionPanel key={faq.question} index={index} className="faq-panel">
              <MatExpansionPanelHeader>
                <MatPanelTitle className="faq-question">
                  {faq.question}
                </MatPanelTitle>
              </MatExpansionPanelHeader>

              <div className="faq-answer-wrap">
                <p className="faq-answer">{faq.answer}</p>
              </div>
            </MatExpansionPanel>
          ))}
        </MatAccordion>

        <FadeUp className="faq-cta-box card">
          <div className="cta-icon-wrap" aria-hidden="true">
            <HelpCircle size={30} />
          </div>
          <h2>Non hai trovato risposta alla tua situazione?</h2>
          <p>
            Ogni persona è unica. Scrivimi un messaggio descrivendo la tua esigenza: sarò felice di darti un primo orientamento e concordare un colloquio conoscitivo.
          </p>
          <MatButton variant="raised" to="/contatti" className="faq-cta-btn">
            <MessageSquare size={16} aria-hidden="true" />
            <span>Scrivimi direttamente</span>
          </MatButton>
        </FadeUp>
      </FadeUp>
    </div>
  );
}
