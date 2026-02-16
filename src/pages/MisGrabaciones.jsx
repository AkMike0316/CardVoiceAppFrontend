import React from 'react';

const MisGrabaciones = () => {
    // Placeholder data for recordings
    const recordings = [
        { id: 1, title: 'Grabación 1', date: '2024-07-29' },
        { id: 2, title: 'Grabación 2', date: '2024-07-28' },
        { id: 3, title: 'Grabación 3', date: '2024-07-27' },
    ];

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">My Recordings</h1>
            <div className="bg-white shadow-md rounded-lg p-4">
                {recordings.length > 0 ? (
                    <ul>
                        {recordings.map(recording => (
                            <li key={recording.id} className="flex justify-between items-center p-2 border-b">
                                <span>{recording.title}</span>
                                <span>{recording.date}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p>You have no saved recordings.</p>
                )}
            </div>
        </div>
    );
};

export default MisGrabaciones;
