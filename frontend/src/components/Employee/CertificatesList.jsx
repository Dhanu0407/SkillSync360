// components/CertificatesList.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Download, Eye, Shield, Calendar, Clock, Award } from 'lucide-react';
import LearningService from '../../services/LearningService';
import './CertificatesList.css';

const CertificatesList = ({ userId, onBack }) => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);

  const loadCertificates = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const data = await LearningService.getUserCertificates(userId);
      setCertificates(data.certificates || []);
    } catch (error) {
      console.error('Error loading certificates:', error);
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  const downloadCertificate = async (certificateId) => {
    try {
      setDownloading(certificateId);
      await LearningService.downloadCertificate(certificateId);
    } catch (error) {
      console.error('Error downloading certificate:', error);
      alert('Failed to download certificate. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  const viewCertificate = async (certificateId) => {
    try {
      const blob = await LearningService.viewCertificate(certificateId);
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      // Clean up the URL after some time
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('Error viewing certificate:', error);
      alert('Failed to view certificate. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="certificates-container">
        <div className="certificates-header">
          {onBack && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <button 
                className="btn-secondary" 
                onClick={onBack}
                style={{ marginBottom: 0 }}
              >
                ← Back to Learning
              </button>
            </div>
          )}
          <h2>My Certificates</h2>
          <p>Your completed course certificates</p>
        </div>
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading certificates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="certificates-container">
      <div className="certificates-header">
        {onBack && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <button 
              className="btn-secondary" 
              onClick={onBack}
              style={{ marginBottom: 0 }}
            >
              ← Back to Learning
            </button>
          </div>
        )}
        <h2>My Certificates</h2>
        <p>Your completed course certificates</p>
      </div>

      {certificates.length === 0 ? (
        <div className="empty-certificates">
          <Award size={64} />
          <h3>No Certificates Yet</h3>
          <p>Complete courses to earn certificates that showcase your skills and achievements.</p>
          <button 
            className="btn-primary"
            onClick={onBack || (() => window.location.hash = '#learning')}
          >
            Browse Courses
          </button>
        </div>
      ) : (
        <div className="certificates-grid">
          {certificates.map((certificate) => (
            <div key={certificate._id} className="certificate-card">
              <div className="certificate-header">
                <div className="certificate-badge">
                  <Award size={24} />
                </div>
                <div className="certificate-info">
                  <h4>{certificate.course?.title || 'Course Title'}</h4>
                  <span className="certificate-id">ID: {certificate.certificateId}</span>
                </div>
              </div>
              
              <div className="certificate-details">
                <div className="detail-item">
                  <Calendar size={16} />
                  <span>
                    {new Date(certificate.issueDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="detail-item">
                  <Clock size={16} />
                  <span>{certificate.metadata?.duration || 'Self-paced'}</span>
                </div>
                {certificate.course?.category && (
                  <div className="detail-item">
                    <Shield size={16} />
                    <span>{certificate.course.category}</span>
                  </div>
                )}
              </div>

              <div className="certificate-actions">
                <button
                  className="btn-primary"
                  onClick={() => downloadCertificate(certificate.certificateId)}
                  disabled={downloading === certificate.certificateId}
                >
                  <Download size={16} />
                  {downloading === certificate.certificateId ? 'Downloading...' : 'Download PDF'}
                </button>
                <button 
                  className="btn-secondary"
                  onClick={() => viewCertificate(certificate.certificateId)}
                >
                  <Eye size={16} />
                  View
                </button>
              </div>

              <div className="verification-code">
                <strong>Verification Code:</strong> {certificate.verificationCode}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CertificatesList;