class Vehicle {
    constructor(brand, model, year, mileage = 0, fuelLevel = 100) {
        this.brand = brand;
        this.model = model;
        this.year = year;
        this.mileage = mileage;
        this.fuelLevel = fuelLevel;
    }

    drive(distance) {
        const fuelNeeded = distance * 0.08;
        if (this.fuelLevel >= fuelNeeded) {
            this.fuelLevel -= fuelNeeded;
            this.mileage += distance;
            return true;
        }
        return false;
    }

    refuel(amount) {
        this.fuelLevel += amount;
    }

    getMaintenance() {
        return this.mileage * 0.05; 
    }
}

class Car extends Vehicle {
    constructor(brand, model, year, mileage, fuelLevel, doors, transmission) {
        super(brand, model, year, mileage, fuelLevel);
        this.doors = doors;
        this.transmission = transmission;
    }

    getMaintenance() {
        return super.getMaintenance() + 200;
    }
}

class Truck extends Vehicle {
    constructor(brand, model, year, mileage, fuelLevel, loadCapacity, isLoaded = false) {
        super(brand, model, year, mileage, fuelLevel);
        this.loadCapacity = loadCapacity;
        this.isLoaded = isLoaded;
    }

    getMaintenance() {
        return super.getMaintenance() + 800;
    }
}

class Motorcycle extends Vehicle {
    constructor(brand, model, year, mileage, fuelLevel, type) {
        super(brand, model, year, mileage, fuelLevel);
        this.type = type;
    }

    getMaintenance() {
        return super.getMaintenance() + 100;
    }
}

class Fleet {
    constructor() {
        this.vehicles = [];
    }

    addVehicle(vehicle) {
        this.vehicles.push(vehicle);
    }

    removeVehicle(index) {
        this.vehicles.splice(index, 1);
    }

    getStatistics() {
        if (this.vehicles.length === 0) return { avgMileage: 0, totalCost: 0 };

        const totalMileage = this.vehicles.reduce((sum, v) => sum + v.mileage, 0);
        const totalCost = this.vehicles.reduce((sum, v) => sum + v.getMaintenance(), 0);

        return {
            avgMileage: (totalMileage / this.vehicles.length).toFixed(2),
            totalCost: totalCost.toFixed(2)
        };
    }

    static filterByType(vehiclesArray, typeClassName) {
        return vehiclesArray.filter(v => v.constructor.name === typeClassName);
    }

    static filterByYear(vehiclesArray, minYear) {
        return vehiclesArray.filter(v => v.year >= minYear);
    }

    static filterByMileage(vehiclesArray, maxMileage) {
        return vehiclesArray.filter(v => v.mileage <= maxMileage);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const myFleet = new Fleet();

    myFleet.addVehicle(new Car("Toyota", "Camry", 2020, 45000, 50, 4, "Автомат"));
    myFleet.addVehicle(new Truck("Volvo", "FH16", 2018, 120000, 200, 25000, true));
    myFleet.addVehicle(new Motorcycle("Yamaha", "R1", 2022, 5000, 15, "Спортивний"));

    const fleetList = document.getElementById('fleetList');
    const statsBox = document.getElementById('statsBox');
    
    const filterType = document.getElementById('filterType');
    const filterYear = document.getElementById('filterYear');
    const filterMileage = document.getElementById('filterMileage');
    
    const addForm = document.getElementById('addForm');
    const typeSelect = document.getElementById('vType');
    
    const carFields = document.getElementById('carFields');
    const truckFields = document.getElementById('truckFields');
    const motoFields = document.getElementById('motoFields');

    typeSelect.addEventListener('change', (e) => {
        carFields.style.display = 'none';
        truckFields.style.display = 'none';
        motoFields.style.display = 'none';

        if (e.target.value === 'Car') carFields.style.display = 'flex';
        if (e.target.value === 'Truck') truckFields.style.display = 'flex';
        if (e.target.value === 'Motorcycle') motoFields.style.display = 'flex';
    });

    window.deleteVehicle = function(index) {
        myFleet.removeVehicle(index);
        renderFleet();
    };

    window.driveVehicle = function(index) {
        const distanceStr = prompt("Введіть відстань для поїздки (км):", "100");
        if (distanceStr) {
            const distance = parseFloat(distanceStr);
            if (!isNaN(distance) && distance > 0) {
                const success = myFleet.vehicles[index].drive(distance);
                if (!success) {
                    alert("Недостатньо палива для такої поїздки! Заправте авто.");
                }
                renderFleet();
            }
        }
    };

    window.refuelVehicle = function(index) {
        const amountStr = prompt("Введіть кількість палива для заправки (л):", "20");
        if (amountStr) {
            const amount = parseFloat(amountStr);
            if (!isNaN(amount) && amount > 0) {
                myFleet.vehicles[index].refuel(amount);
                renderFleet();
            }
        }
    };

    function renderFleet() {
        fleetList.innerHTML = '';
        
        let displayVehicles = myFleet.vehicles;

        const typeVal = filterType.value;
        const yearVal = parseInt(filterYear.value);
        const mileageVal = parseInt(filterMileage.value);

        if (typeVal !== "All") displayVehicles = Fleet.filterByType(displayVehicles, typeVal);
        if (!isNaN(yearVal)) displayVehicles = Fleet.filterByYear(displayVehicles, yearVal);
        if (!isNaN(mileageVal)) displayVehicles = Fleet.filterByMileage(displayVehicles, mileageVal);

        if (displayVehicles.length === 0) {
            fleetList.innerHTML = '<p style="color: #888;">Транспортних засобів не знайдено.</p>';
        }

        displayVehicles.forEach(v => {
            const originalIndex = myFleet.vehicles.indexOf(v);
            
            let typeName = "";
            let extraDetails = "";

            if (v instanceof Car) {
                typeName = "Легкове авто";
                extraDetails = `Двері: ${v.doors} | Коробка: ${v.transmission}`;
            }
            if (v instanceof Truck) {
                typeName = "Вантажівка";
                extraDetails = `Вантажопідйомність: ${v.loadCapacity} кг | Статус: ${v.isLoaded ? 'Завантажена' : 'Порожня'}`;
            }
            if (v instanceof Motorcycle) {
                typeName = "Мотоцикл";
                extraDetails = `Тип: ${v.type}`;
            }

            fleetList.innerHTML += `
                <div class="card">
                    <div class="card-info">
                        <strong>${v.brand} ${v.model} (${v.year})</strong> — ${typeName}
                        <div class="card-details">
                            Пробіг: <span style="color: #fff">${v.mileage} км</span> | 
                            Паливо: <span style="color: #fff">${v.fuelLevel.toFixed(1)} л.</span><br>
                            <span style="color: #1976d2;">${extraDetails}</span><br>
                            <em>Очікувана вартість ТО: ${v.getMaintenance().toFixed(2)} грн.</em>
                        </div>
                    </div>
                    <div class="card-actions">
                        <button class="action-btn" onclick="driveVehicle(${originalIndex})">Їхати</button>
                        <button class="action-btn" onclick="refuelVehicle(${originalIndex})">Заправити</button>
                        <button class="delete-btn" onclick="deleteVehicle(${originalIndex})">Видалити</button>
                    </div>
                </div>
            `;
        });

        updateStats();
    }

    function updateStats() {
        const stats = myFleet.getStatistics();
        statsBox.innerHTML = `
            <p>Середній пробіг: <b style="color: #fff">${stats.avgMileage} км</b></p>
            <p>Загальна вартість ТО: <b style="color: #fff">${stats.totalCost} грн.</b></p>
        `;
    }

    filterType.addEventListener('change', renderFleet);
    filterYear.addEventListener('input', renderFleet);
    filterMileage.addEventListener('input', renderFleet);

    addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const type = document.getElementById('vType').value;
        const brand = document.getElementById('vBrand').value;
        const model = document.getElementById('vModel').value;
        const year = parseInt(document.getElementById('vYear').value);
        const mileage = parseInt(document.getElementById('vMileage').value);

        let newVehicle;
        
        if(type === "Car") {
            const doors = parseInt(document.getElementById('vDoors').value) || 4;
            const trans = document.getElementById('vTransmission').value;
            newVehicle = new Car(brand, model, year, mileage, 100, doors, trans);
        }
        if(type === "Truck") {
            const capacity = parseInt(document.getElementById('vLoadCapacity').value) || 5000;
            const isLoaded = document.getElementById('vIsLoaded').checked;
            newVehicle = new Truck(brand, model, year, mileage, 200, capacity, isLoaded);
        }
        if(type === "Motorcycle") {
            const mType = document.getElementById('vMotoType').value;
            newVehicle = new Motorcycle(brand, model, year, mileage, 20, mType);
        }

        myFleet.addVehicle(newVehicle);
        renderFleet();
        addForm.reset();
        
        carFields.style.display = 'flex';
        truckFields.style.display = 'none';
        motoFields.style.display = 'none';
    });

    renderFleet();
});