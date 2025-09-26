{showModal && modalData && (
  <div className="alert-modal" onClick={() => setShowModal(false)}>
    <div className="alert-dialog" onClick={(e) => e.stopPropagation()}>
      <h3>{modalData.Message}</h3>
      <p>{modalData.Description}</p>
      <p>
        <strong>Date:</strong> {modalData.CreateDate?.slice(0, 10)}
      </p>
      <button onClick={() => setShowModal(false)}>Close</button>
    </div>
  </div>
)}
