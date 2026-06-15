import { initMap, updateMapData } from './map.js';
import { initUI, openVillageModal } from './ui.js';
import { initAnalytics } from './analytics.js';
import { initFuture } from './future.js';

document.addEventListener('DOMContentLoaded', () => {
    // Initialize the Map/Globe
    initMap('globe-container', (pointData, year) => {
        openVillageModal(pointData);
    });

    // Initialize UI and hook up the year slider change event
    initUI((year) => {
        updateMapData(year);
    });
    
    // Initialize Dashboards
    setTimeout(() => {
        initAnalytics();
        initFuture();
    }, 1000);

    // Handle tab switching visually and logically
    const navBtns = document.querySelectorAll('.nav-btn');
    const sidebars = document.querySelectorAll('.sidebar');
    const tabContents = document.querySelectorAll('.tab-content');

    navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            navBtns.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            
            const tab = e.currentTarget.dataset.tab;
            
            // Hide all tab contents
            tabContents.forEach(tc => {
                tc.classList.add('hidden');
            });
            
            if (tab === 'map') {
                // Show map sidebars
                sidebars.forEach(sb => sb.classList.remove('hidden'));
            } else {
                // Hide map sidebars
                sidebars.forEach(sb => sb.classList.add('hidden'));
                
                // Show specific tab placeholder
                const activeTab = document.getElementById(`tab-${tab}`);
                if (activeTab) {
                    activeTab.classList.remove('hidden');
                    // Simple animation
                    gsap.fromTo(activeTab, 
                        { scale: 0.9, opacity: 0 }, 
                        { scale: 1, opacity: 1, duration: 0.3 }
                    );
                }
            }
        });
    });
});
